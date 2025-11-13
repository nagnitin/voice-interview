import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function getTechIcon(tech: string): string {
  const techIcons: Record<string, string> = {
    'javascript': 'javascript',
    'typescript': 'typescript',
    'react': 'react',
    'nextjs': 'nextjs',
    'nodejs': 'nodejs',
    'python': 'python',
    'java': 'java',
    'csharp': 'csharp',
    'go': 'go',
    'rust': 'rust',
    'php': 'php',
    'ruby': 'ruby',
    'swift': 'swift',
    'kotlin': 'kotlin',
    'dart': 'dart',
    'html': 'html5',
    'css': 'css3',
    'sass': 'sass',
    'tailwind': 'tailwindcss',
    'bootstrap': 'bootstrap',
    'vue': 'vue',
    'angular': 'angular',
    'svelte': 'svelte',
    'express': 'express',
    'fastapi': 'fastapi',
    'django': 'django',
    'flask': 'flask',
    'spring': 'spring',
    'laravel': 'laravel',
    'rails': 'rails',
    'mongodb': 'mongodb',
    'postgresql': 'postgresql',
    'mysql': 'mysql',
    'redis': 'redis',
    'aws': 'amazonwebservices',
    'gcp': 'googlecloud',
    'azure': 'microsoftazure',
    'docker': 'docker',
    'kubernetes': 'kubernetes',
    'git': 'git',
    'github': 'github',
    'gitlab': 'gitlab',
    'figma': 'figma',
    'adobe': 'adobe',
    'sketch': 'sketch',
  }
  
  return techIcons[tech.toLowerCase()] || 'code'
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'easy':
      return 'text-green-600 bg-green-100'
    case 'medium':
      return 'text-yellow-600 bg-yellow-100'
    case 'hard':
      return 'text-red-600 bg-red-100'
    default:
      return 'text-gray-600 bg-gray-100'
  }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600 bg-green-100'
  if (score >= 60) return 'text-yellow-600 bg-yellow-100'
  return 'text-red-600 bg-red-100'
}
