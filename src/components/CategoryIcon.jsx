import {
  Briefcase,
  Sparkles,
  Code2,
  Terminal,
  BookOpen,
  FolderGit2,
  FileText,
  Users,
  BrainCircuit,
  MessageSquare,
  Compass,
} from 'lucide-react';

const ICON_MAP = {
  Briefcase,
  Sparkles,
  Code2,
  Terminal,
  BookOpen,
  FolderGit2,
  FileText,
  Users,
  BrainCircuit,
  MessageSquare,
};

export default function CategoryIcon({ name, size = 20, className = '' }) {
  const Icon = ICON_MAP[name] || Compass;
  return <Icon size={size} className={className} aria-hidden="true" />;
}
