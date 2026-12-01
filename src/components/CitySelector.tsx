import { useData } from '@/context/DataContext';
import { CITIES } from '@/services/csvDataService';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin } from 'lucide-react';

export function CitySelector() {
  const { selectedCity, setSelectedCity } = useData();

  return (
    <div className="relative w-48 z-50">
      <Select value={selectedCity} onValueChange={setSelectedCity}>
        <SelectTrigger className="bg-muted/40 border-border/50 text-foreground backdrop-blur-md hover:bg-muted/60 transition-colors focus:ring-cyan-500/50">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-cyan-400" />
            <SelectValue placeholder="Select District" />
          </div>
        </SelectTrigger>
        <SelectContent className="bg-slate-900 border-border/50 text-foreground max-h-[300px]">
          {CITIES.map(city => (
            <SelectItem key={city} value={city}>
              {city}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
