/** The whole archive is one JSON document of this shape. See README.md for a guide. */
export interface Archive {
  meta: Meta;
  /** Optional: when absent, one lineage is derived per grandparent of the home person. */
  lineages?: Lineage[];
  people: Person[];
  families: Family[];
  events: StoryEvent[];
  artifacts: Artifact[];
  places: Place[];
  sources: Source[];
  chapters: Chapter[];
}

export interface Meta {
  title: string;
  subtitle?: string;
  homePersonId: string;
  sample?: boolean;
  note?: string;
  updated?: string;
}

/** Colour follows the lineage: everyone above (and beside) headPersonId shares it. */
export interface Lineage { id: string; label: string; region?: string; headPersonId: string }

/** Dates are ISO and may be partial: "1669", "1669-10" or "1669-10-14". */
export interface Vital { date?: string; placeId?: string; circa?: boolean }

export interface Person {
  id: string;
  given: string;
  surname: string;
  nativeName?: string;
  sex: 'M' | 'F' | 'U';
  birth?: Vital;
  death?: Vital;
  living?: boolean;
  occupation?: string;
  confidence?: 'documented' | 'probable';
  /** Paragraphs. [[personId|label]] links a person, {{sourceId}} cites a source. */
  story?: string[];
  /** True when the story is a short summary of the records, not a written biography. */
  brief?: boolean;
  notes?: string[];
  sourceIds?: string[];
}

/** One couple (or single parent) and their children. All relationships come from here. */
export interface Family { id: string; partnerIds: string[]; childIds: string[]; marriage?: Vital }

export type EventType = 'birth' | 'marriage' | 'death' | 'migration' | 'work' | 'hardship' | 'home' | 'record';

export interface StoryEvent {
  id: string;
  type: EventType;
  date: string;
  title: string;
  text?: string;
  personIds: string[];
  placeId?: string;
  /** For journeys: draws a line on the map. */
  fromPlaceId?: string;
  artifactIds?: string[];
  sourceIds?: string[];
}

export interface Artifact {
  id: string;
  title: string;
  kind: string;
  date?: string;
  placeId?: string;
  personIds: string[];
  sourceId?: string;
  image: string;
  thumb?: string;
  language?: string;
  original?: string;
  translation?: string;
  analysis?: string[];
}

export interface Place { id: string; name: string; country?: string; lat?: number; lng?: number; note?: string }

export interface Source { id: string; title: string; type?: string; repository?: string; citation?: string; quality?: string; note?: string }

export type Block =
  | { type: 'text'; text: string }
  | { type: 'figure'; artifactId: string; caption?: string }
  | { type: 'quote'; original: string; translation?: string; artifactId?: string };

export interface Chapter { id: string; title: string; range?: string; lineageId?: string; blocks: Block[] }
