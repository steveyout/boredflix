import {
  Baby, BookOpen, Clapperboard, Drama, Ghost, Heart, Landmark, Laugh, Mic2, Music, Newspaper, Rocket, Search, Shield,
  Sparkles, Swords, Tv, Users, Zap, Film, Mountain, Skull, type LucideProps,
} from 'lucide-react';

const MAP: Record<string, React.ComponentType<LucideProps>> = {
  Action: Zap,
  'Action & Adventure': Zap,
  Adventure: Mountain,
  Animation: Sparkles,
  Comedy: Laugh,
  Crime: Shield,
  Documentary: BookOpen,
  Drama: Drama,
  Family: Users,
  Fantasy: Sparkles,
  History: Landmark,
  Horror: Skull,
  Music: Music,
  Mystery: Search,
  Romance: Heart,
  'Science Fiction': Rocket,
  'Sci-Fi & Fantasy': Rocket,
  'TV Movie': Tv,
  Thriller: Ghost,
  War: Swords,
  'War & Politics': Swords,
  Western: Film,
  Kids: Baby,
  News: Newspaper,
  Reality: Clapperboard,
  Soap: Drama,
  Talk: Mic2,
};

export default function GenreIcon({ name, ...p }: { name: string } & LucideProps) {
  const I = MAP[name] ?? Film;
  return <I {...p} />;
}
