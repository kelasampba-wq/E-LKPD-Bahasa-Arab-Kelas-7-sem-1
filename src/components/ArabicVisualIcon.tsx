import React from 'react';
import {
  Award,
  Backpack,
  Bike,
  BookMarked,
  BookOpen,
  Box,
  Briefcase,
  Building2,
  Calendar,
  Check,
  Clock,
  Compass,
  Droplet,
  Eraser,
  FlaskConical,
  Folder,
  GraduationCap,
  Heart,
  Home,
  Laptop,
  MapPin,
  Maximize2,
  Palette,
  PenTool,
  Pencil,
  Presentation,
  Ruler,
  School,
  Scissors,
  Shield,
  Smile,
  Sparkles,
  Star,
  Sun,
  Trophy,
  User,
  UserCheck,
  Users,
  Utensils,
} from 'lucide-react';

interface ArabicVisualIconProps {
  iconKey?: string;
  className?: string;
}

export const ArabicVisualIcon: React.FC<ArabicVisualIconProps> = ({
  iconKey = 'book',
  className = 'w-6 h-6',
}) => {
  switch (iconKey) {
    case 'mosque':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 3v2" />
          <path d="M8 10c0-2.8 1.8-4.5 4-5 2.2.5 4 2.2 4 5" />
          <path d="M4 21v-8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8" />
          <path d="M10 21v-4a2 2 0 0 1 4 0v4" />
          <path d="M2 21h20" />
          <path d="M4 11V7" />
          <path d="M20 11V7" />
        </svg>
      );
    case 'board':
    case 'classroom':
      return <Presentation className={className} />;
    case 'sun':
    case 'sunset':
      return <Sun className={className} />;
    case 'hand':
    case 'smile':
      return <Smile className={className} />;
    case 'user':
    case 'boy':
    case 'girl':
      return <User className={className} />;
    case 'idcard':
      return <UserCheck className={className} />;
    case 'map':
      return <MapPin className={className} />;
    case 'teacher':
    case 'users':
    case 'family':
      return <Users className={className} />;
    case 'student':
      return <GraduationCap className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'school':
      return <School className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'notebook':
      return <BookMarked className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'utensils':
    case 'canteen':
      return <Utensils className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'droplet':
      return <Droplet className={className} />;
    case 'maximize':
      return <Maximize2 className={className} />;
    case 'building':
      return <Building2 className={className} />;
    case 'flask':
    case 'lab':
      return <FlaskConical className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'trophy':
    case 'yard':
      return <Trophy className={className} />;
    case 'bike':
      return <Bike className={className} />;
    case 'check':
      return <Check className={className} />;
    case 'bag':
      return <Backpack className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'pen':
      return <PenTool className={className} />;
    case 'pencil':
      return <Pencil className={className} />;
    case 'ruler':
      return <Ruler className={className} />;
    case 'eraser':
      return <Eraser className={className} />;
    case 'box':
      return <Box className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'scissors':
      return <Scissors className={className} />;
    case 'folder':
      return <Folder className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    default:
      return <BookOpen className={className} />;
  }
};
