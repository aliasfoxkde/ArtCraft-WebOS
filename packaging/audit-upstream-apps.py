#!/usr/bin/env python3
"""Audit app repositories found on OpenPlayground and artcraft-candidates.

Prints JSON only; it never edits the catalog or downloads/builds app artifacts.
Requires Python 3.10+ and a GitHub token (GH_TOKEN/GITHUB_TOKEN or `gh auth`).
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

PLAYGROUND_URL = "https://playground.daijro.dev/"
ORG_API_URL = "https://api.github.com/orgs/artcraft-candidates/repos?per_page=100"
API_ROOT = "https://api.github.com"
REQUESTED_REPOSITORIES = ("obs-rust/obs-studio",)


class RepositoryLinks(HTMLParser):
    """Collect only catalog-card source links, not arbitrary GitHub links."""

    def __init__(self) -> None:
        super().__init__()
        self.repositories: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag != "a":
            return
        values = dict(attrs)
        if "repo" not in (values.get("class") or "").split():
            return
        url = values.get("href") or ""
        match = re.fullmatch(r"https://github\.com/([^/]+/[^/]+)/?", url)
        if match:
            self.repositories.add(match.group(1))


def github_token() -> str | None:
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if token:
        return token
    try:
        return subprocess.check_output(
            ["gh", "auth", "token"], text=True, stderr=subprocess.DEVNULL
        ).strip() or None
    except (FileNotFoundError, subprocess.CalledProcessError):
        return None


def request_json(url: str, token: str | None) -> object:
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "ArtCraft-WebOS-catalog-audit"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        if error.code == 404:
            return None
        if error.code == 403 and error.headers.get("X-RateLimit-Remaining") == "0":
            raise RuntimeError("GitHub API rate limit reached; authenticate with `gh auth login`.") from error
        raise RuntimeError(f"GitHub API request failed ({error.code}): {url}") from error


def repo_metadata(repository: str, token: str | None) -> dict:
    result = request_json(f"{API_ROOT}/repos/{repository}", token)
    if not isinstance(result, dict):
        raise RuntimeError(f"GitHub repository not found: {repository}")
    return result


def organization_repositories(token: str | None) -> list[dict]:
    repositories = []
    page = 1
    while True:
        result = request_json(f"{ORG_API_URL}&page={page}", token)
        if not isinstance(result, list):
            raise RuntimeError("Could not read the artcraft-candidates organization repository list.")
        repositories.extend(result)
        if len(result) < 100:
            return repositories
        page += 1


def audit_repository(discovered: str, token: str | None) -> dict:
    discovered_info = repo_metadata(discovered, token)
    fork_parent = (discovered_info.get("parent") or {}).get("full_name") if discovered_info.get("fork") else None
    canonical = fork_parent or discovered_info["full_name"]
    info = discovered_info if not fork_parent else repo_metadata(canonical, token)
    release = request_json(f"{API_ROOT}/repos/{canonical}/releases/latest", token)
    assets = release.get("assets", []) if isinstance(release, dict) else []
    return {
        "discovered_repository": discovered_info["full_name"],
        "discovered_is_fork": bool(discovered_info.get("fork")),
        "fork_parent": fork_parent,
        "repository": canonical,
        "default_branch": info.get("default_branch"),
        "license": (info.get("license") or {}).get("spdx_id"),
        "latest_release": release.get("tag_name") if isinstance(release, dict) else None,
        "release_assets": [
            {"name": asset["name"], "size_bytes": asset["size"]}
            for asset in assets
        ],
        "web_wasm_named_assets": [
            asset["name"] for asset in assets
            if re.search(r"(web|wasm|browser|static|html)", asset["name"], re.IGNORECASE)
        ],
    }


def main() -> int:
    token = github_token()
    if not token:
        print("GitHub authentication required: run `gh auth login` or set GH_TOKEN.", file=sys.stderr)
        return 2

    page_request = urllib.request.Request(
        PLAYGROUND_URL,
        headers={"User-Agent": "Mozilla/5.0 (compatible; ArtCraft-WebOS-catalog-audit/1.0)"},
    )
    with urllib.request.urlopen(page_request, timeout=30) as response:
        page = response.read().decode("utf-8", errors="replace")
    links = RepositoryLinks()
    links.feed(page)
    if not links.repositories:
        raise RuntimeError("No GitHub source links found on OpenPlayground; inspect its page format.")

    org_repositories = organization_repositories(token)
    org_names = {item["full_name"] for item in org_repositories}
    sources = {
        "playground_catalog": PLAYGROUND_URL,
        "candidate_organization": "https://github.com/orgs/artcraft-candidates/repositories",
        "audit_method": "Latest GitHub release asset names are reported without inference; forks are resolved to their canonical GitHub parent. A missing keyword match needs manual asset review.",
    }

    with ThreadPoolExecutor(max_workers=4) as pool:
        playground = list(pool.map(lambda name: audit_repository(name, token), sorted(links.repositories)))
        candidates = list(pool.map(lambda name: audit_repository(name, token), sorted(org_names)))
        requested = list(pool.map(lambda name: audit_repository(name, token), REQUESTED_REPOSITORIES))
    print(json.dumps({"sources": sources, "playground": playground, "artcraft_candidates": candidates,
                      "requested_candidates": requested}, indent=2))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, RuntimeError, urllib.error.URLError) as error:
        print(f"catalog audit failed: {error}", file=sys.stderr)
        raise SystemExit(1)
