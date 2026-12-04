import {
  Scissors,
  Sparkles,
  User,
  Scissors as ScissorsIcon,
  Baby,
  Droplets,
  Palette,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageSquare,
  Check,
  Star,
  ArrowRight,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Loader2,
  Moon,
  Sun,
  Shield,
  Award,
  TrendingUp,
  Heart,
  Zap,
  Eye,
  Search,
  Quote,
  Image,
  Brush,
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';

// Replace non-existent icons with alternatives
const Spa = (props: LucideProps) => <Scissors {...props} />; // Use scissors for spa
const Instagram = (props: LucideProps) => <MessageSquare {...props} />; // Use message square for instagram
const Facebook = (props: LucideProps) => <MessageSquare {...props} />; // Use message square for facebook
const Tiktok = (props: LucideProps) => <Zap {...props} />; // Use zap for tiktok
const Comb = (props: LucideProps) => <Scissors {...props} />; // Use scissors for comb
const Razor = (props: LucideProps) => <Scissors {...props} />; // Use scissors for razor

interface IconComponentProps extends LucideProps {
  size?: number;
}

const createIcon = (Component: React.ComponentType<LucideProps>, defaultSize = 20) => {
  const Icon = ({ size = defaultSize, ...props }: IconComponentProps) => (
    <Component size={size} {...props} />
  );
  Icon.displayName = Component.displayName || Component.name || 'Icon';
  return Icon;
};

export const Icons = {
  scissors: createIcon(Scissors),
  sparkles: createIcon(Sparkles),
  user: createIcon(User),
  spa: createIcon(Spa),
  feather: createIcon(ScissorsIcon), // Using scissors for feather
  baby: createIcon(Baby),
  droplets: createIcon(Droplets),
  palette: createIcon(Palette),
  mapPin: createIcon(MapPin),
  phone: createIcon(Phone),
  mail: createIcon(Mail),
  clock: createIcon(Clock),
  instagram: createIcon(Instagram),
  facebook: createIcon(Facebook),
  tiktok: createIcon(Tiktok),
  messageSquare: createIcon(MessageSquare),
  check: createIcon(Check),
  star: createIcon(Star),
  arrowRight: createIcon(ArrowRight),
  menu: createIcon(Menu, 24),
  x: createIcon(X, 24),
  chevronDown: createIcon(ChevronDown),
  chevronRight: createIcon(ChevronRight),
  loader: createIcon(Loader2, 24),
  moon: createIcon(Moon, 24),
  sun: createIcon(Sun, 24),
  shield: createIcon(Shield),
  award: createIcon(Award),
  trendingUp: createIcon(TrendingUp),
  heart: createIcon(Heart),
  zap: createIcon(Zap),
  eye: createIcon(Eye),
  search: createIcon(Search),
  quote: createIcon(Quote, 32),
  photo: createIcon(Image),
  scissorsIcon: createIcon(ScissorsIcon),
  comb: createIcon(Comb),
  razor: createIcon(Razor),
  brush: createIcon(Brush),
} as const;

export type IconName = keyof typeof Icons;