export function parseSweepArgs(args, phaseNames) {
  let phase = null;
  let help = false;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--help' || arg === '-h') {
      help = true;
      continue;
    }
    if (arg !== '--phase') {
      throw new Error(arg.startsWith('-') ? `Unknown option "${arg}"` : `Unexpected argument "${arg}"`);
    }
    if (phase !== null) throw new Error('Only one --phase may be selected');

    const value = args[index + 1];
    if (!value || value.startsWith('-')) throw new Error('--phase requires a phase name');
    if (!phaseNames.includes(value)) throw new Error(`Unknown phase "${value}"`);
    phase = value;
    index += 1;
  }

  if (help && phase !== null) throw new Error('--help cannot be combined with --phase');
  return { phase, help };
}

export function shouldRunSweepPhase(selection, phaseName) {
  return selection.phase === null
    || selection.phase === phaseName
    || phaseName === 'boot-welcome';
}
