import { Baby, FileText, Flame, Hammer, Heart, House, Leaf, Ship } from 'lucide-react';
import type { EventType } from '../lib/types';

const ICONS = { birth: Baby, marriage: Heart, death: Leaf, migration: Ship, work: Hammer, hardship: Flame, home: House, record: FileText };
export const EVENT_LABELS: Record<EventType, string> = { birth: 'Births', marriage: 'Marriages', death: 'Deaths', migration: 'Journeys', work: 'Work', hardship: 'Hardship', home: 'Home life', record: 'Records' };
export function EventIcon({ type, size = 16 }: { type: EventType; size?: number }) { const I = ICONS[type] ?? FileText; return <I size={size} strokeWidth={1.9} aria-hidden />; }
