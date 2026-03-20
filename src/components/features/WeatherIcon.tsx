import { Sun, Cloud, CloudRain, CloudSun, CloudDrizzle } from "lucide-react";

interface WeatherIconProps {
  cloudCover: number;
  size?: number;
  className?: string;
}

export default function WeatherIcon({ cloudCover, size = 20, className = "" }: WeatherIconProps) {
  if (cloudCover < 20)
    return <Sun size={size} className={`text-primary ${className}`} />;
  if (cloudCover < 50)
    return <CloudSun size={size} className={`text-amber-400 ${className}`} />;
  if (cloudCover < 75)
    return <Cloud size={size} className={`text-text-secondary ${className}`} />;
  if (cloudCover < 90)
    return <CloudDrizzle size={size} className={`text-gray-400 ${className}`} />;
  return <CloudRain size={size} className={`text-gray-500 ${className}`} />;
}
