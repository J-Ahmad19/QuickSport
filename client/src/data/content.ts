import type { LucideIcon } from 'lucide-react'
import {
  Dumbbell,
  Feather,
  MapPin,
  Swords,
  Target,
  Timer,
  Trophy,
  Volleyball,
  Zap,
} from 'lucide-react'

export type Sport = {
  name: string
  venues: number
  icon: LucideIcon
  gradient: string
}

export const sports: Sport[] = [
  { name: 'Badminton', venues: 24, icon: Feather, gradient: 'from-court-500 to-court-700' },
  { name: 'Turf Football', venues: 18, icon: Trophy, gradient: 'from-mint-500 to-emerald-600' },
  { name: 'Tennis', venues: 14, icon: Target, gradient: 'from-energy-500 to-energy-700' },
  { name: 'Cricket Nets', venues: 11, icon: Zap, gradient: 'from-court-400 to-indigo-600' },
  { name: 'Basketball', venues: 9, icon: Volleyball, gradient: 'from-orange-400 to-amber-600' },
  { name: 'Table Tennis', venues: 16, icon: Timer, gradient: 'from-rose-400 to-pink-600' },
  { name: 'Pickleball', venues: 7, icon: Swords, gradient: 'from-teal-400 to-cyan-600' },
  { name: 'Squash', venues: 8, icon: Dumbbell, gradient: 'from-violet-500 to-purple-700' },
]

export type Venue = {
  id?: string
  name: string
  area: string
  city: string
  sport: string
  rating: number
  reviews: number
  price: number
  unit: string
  amenities: string[]
  gradient: string
  icon: LucideIcon
  primaryPhoto?: string
}

export const venues: Venue[] = [
  {
    name: 'Skyline Badminton Arena',
    area: 'Andheri West',
    city: 'Mumbai',
    sport: 'Badminton',
    rating: 4.9,
    reviews: 212,
    price: 350,
    unit: 'hr',
    amenities: ['Parking', 'Pro shop', 'Showers'],
    gradient: 'from-court-400 via-court-500 to-court-700',
    icon: Feather,
  },
  {
    name: 'GreenPlay Turf',
    area: 'Indiranagar',
    city: 'Bengaluru',
    sport: 'Turf Football',
    rating: 4.8,
    reviews: 178,
    price: 1200,
    unit: 'hr',
    amenities: ['Floodlights', 'Changing rooms'],
    gradient: 'from-mint-500 via-emerald-500 to-emerald-700',
    icon: Trophy,
  },
  {
    name: 'Ace Tennis Club',
    area: 'Koramangala',
    city: 'Bengaluru',
    sport: 'Tennis',
    rating: 4.9,
    reviews: 96,
    price: 800,
    unit: 'hr',
    amenities: ['Coaching', 'Ball machine'],
    gradient: 'from-energy-400 via-energy-500 to-energy-700',
    icon: Target,
  },
  {
    name: 'Smash Central TT',
    area: 'HSR Layout',
    city: 'Bengaluru',
    sport: 'Table Tennis',
    rating: 4.7,
    reviews: 143,
    price: 200,
    unit: 'hr',
    amenities: ['Wi-Fi', 'Café'],
    gradient: 'from-rose-400 via-rose-500 to-pink-700',
    icon: Timer,
  },
  {
    name: 'BlueLine Sports Hub',
    area: 'Bandra West',
    city: 'Mumbai',
    sport: 'Multi-sport',
    rating: 4.6,
    reviews: 230,
    price: 400,
    unit: 'hr',
    amenities: ['Gym', 'Café', 'Parking'],
    gradient: 'from-court-500 via-indigo-500 to-violet-700',
    icon: Volleyball,
  },
  {
    name: 'The Grand Court',
    area: 'Viman Nagar',
    city: 'Pune',
    sport: 'Pickleball',
    rating: 4.8,
    reviews: 61,
    price: 600,
    unit: 'hr',
    amenities: ['Lighting', 'Lounge'],
    gradient: 'from-teal-400 via-teal-500 to-cyan-700',
    icon: Swords,
  },
]

export type Match = {
  title: string
  time: string
  spots: number
  level: string
  icon: LucideIcon
  accent: string
}

export const matches: Match[] = [
  {
    title: '4v4 Turf Football',
    time: 'Today · 6:00 PM',
    spots: 2,
    level: 'Mid-level',
    icon: Trophy,
    accent: 'from-mint-500 to-emerald-600',
  },
  {
    title: 'Doubles Badminton',
    time: 'Today · 7:30 PM',
    spots: 1,
    level: 'Competitive',
    icon: Feather,
    accent: 'from-court-500 to-court-700',
  },
  {
    title: 'Casual Tennis Rally',
    time: 'Tomorrow · 6:00 AM',
    spots: 3,
    level: 'Casual',
    icon: Target,
    accent: 'from-energy-500 to-energy-700',
  },
]

export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Venues', href: '/venues' },
  { label: 'Sports', href: '/#sports' },
  { label: 'Community', href: '/#community' },
  { label: 'How it works', href: '/#how-it-works' },
]

export const searchChips = ['Badminton courts', 'Turf grounds', 'Tennis tables', 'Pickleball', 'Cricket nets']

export const location = MapPin