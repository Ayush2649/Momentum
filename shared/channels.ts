// Storage IDs are stable: changing one would invalidate encrypted connections and historical entries.
export const channelWorkspaces = [
  { id: 'bit-by-bit', path: 'bit-by-bit', label: 'Bit by Bit' },
  { id: 'teliorhythm', path: 'teleorithm', label: 'Teleorithm' },
  { id: 'teleotales', path: 'teleotales', label: 'TeleoTales' },
] as const;

export type ChannelId = typeof channelWorkspaces[number]['id'];
export const reflectionAreas = [
  { id: 'personal', label: 'Personal' },
  ...channelWorkspaces,
  { id: 'growth', label: 'Professional growth' },
] as const;
export type ReflectionArea = typeof reflectionAreas[number]['id'];
export function isChannelId(value: unknown): value is ChannelId {
  return channelWorkspaces.some(channel => channel.id === value);
}
export function reflectionAreaLabel(id: string): string {
  return reflectionAreas.find(area => area.id === id)?.label ?? id;
}
