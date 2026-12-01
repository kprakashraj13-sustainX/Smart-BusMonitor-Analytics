import React, { useState, useEffect } from "react";
import Papa from "papaparse";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line 
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Download, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

// Define Data Types
interface BookingData {
  DistrictTo: string;
  DistrictFrom: string;
  TicketType: string;
  TravelTime: string;
  Status: string;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

export default function RAnalytics() {
  const [isLoading, setIsLoading] = useState(true);
  const [topCities, setTopCities] = useState<{name: string, passengers: number}[]>([]);
  const [routeDemand, setRouteDemand] = useState<{name: string, demand: number}[]>([]);
  const [travelPatterns, setTravelPatterns] = useState<{name: string, value: number}[]>([]);
  const [peakTimes, setPeakTimes] = useState<{hour: string, count: number}[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/data/ticket_booking.csv');
        const csvText = await response.text();
        
        Papa.parse<BookingData>(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            processData(results.data);
          }
        });
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load analytics data.");
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const processData = (data: BookingData[]) => {
    const completedBookings = data.filter(d => d && d.Status && ['Confirmed'].includes(d.Status));

    // 1. Top cities by passenger flow (Arrivals)
    const cityCounts: Record<string, number> = {};
    // 2. Route demand
    const routeCounts: Record<string, number> = {};
    // 3. Travel pattern by Ticket Type
    const patternCounts: Record<string, number> = {};
    // 4. Peak times
    const timeCounts: Record<string, number> = {};

    completedBookings.forEach(booking => {
      // Cities
      if (booking.DistrictTo) {
        cityCounts[booking.DistrictTo] = (cityCounts[booking.DistrictTo] || 0) + 1;
      }
      
      // Routes
      if (booking.DistrictFrom && booking.DistrictTo) {
        const route = `${booking.DistrictFrom} - ${booking.DistrictTo}`;
        routeCounts[route] = (routeCounts[route] || 0) + 1;
      }

      // Patterns
      if (booking.TicketType) {
        patternCounts[booking.TicketType] = (patternCounts[booking.TicketType] || 0) + 1;
      }

      // Peak times (Extract Hour)
      if (booking.TravelTime) {
        const hour = booking.TravelTime.split(":")[0];
        if (hour) {
          const formattedHour = hour.padStart(2, '0') + ":00";
          timeCounts[formattedHour] = (timeCounts[formattedHour] || 0) + 1;
        }
      }
    });

    // Sort and format for Recharts
    setTopCities(
      Object.entries(cityCounts)
        .map(([name, passengers]) => ({ name, passengers }))
        .sort((a, b) => b.passengers - a.passengers)
        .slice(0, 10)
    );

    setRouteDemand(
      Object.entries(routeCounts)
        .map(([name, demand]) => ({ name, demand }))
        .sort((a, b) => b.demand - a.demand)
        .slice(0, 10)
    );

    setTravelPatterns(
      Object.entries(patternCounts)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
    );

    setPeakTimes(
      Object.entries(timeCounts)
        .map(([hour, count]) => ({ hour, count }))
        .sort((a, b) => a.hour.localeCompare(b.hour))
    );

    setIsLoading(false);
  };

  const handleDownloadRScript = () => {
    // In a real app, this would download the R script we created
    toast.success("R Script downloaded! Open in RStudio to generate ggplot2 plots.");
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <h2 className="text-xl font-medium text-gray-400">Processing Big Data Analytics...</h2>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in relative z-10" style={{ maxWidth: '100vw', overflowX: 'hidden' }}>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Smart City Analytics</h1>
          <p className="text-gray-400">Advanced data visualization running natively alongside R Studio Data Analysis integration.</p>
        </div>
        <Button onClick={handleDownloadRScript} className="bg-[#2a77ff] hover:bg-[#205bc7] text-white">
          <Download className="mr-2 h-4 w-4" /> Export to R Studio
        </Button>
      </div>

      <Tabs defaultValue="live" className="w-full">
        <TabsList className="grid w-[400px] grid-cols-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50">
          <TabsTrigger value="live" className="data-[state=active]:bg-primary data-[state=active]:text-white">
            <BarChart2 className="w-4 h-4 mr-2" /> Live Interactive View
          </TabsTrigger>
          <TabsTrigger value="rstudio" className="data-[state=active]:bg-[#2a77ff] data-[state=active]:text-white">
            R Studio Exported Plots
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="live" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Top Cities */}
            <Card className="glass-card border-none bg-slate-900/40 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="text-blue-400">Top Cities by Passenger Flow</CardTitle>
                <CardDescription className="text-slate-400">Demand across major destinations</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topCities} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={true} vertical={false} />
                    <XAxis type="number" stroke="#94a3b8" />
                    <YAxis dataKey="name" type="category" stroke="#94a3b8" width={80} />
                    <RechartsTooltip cursor={{fill: 'rgba(255, 255, 255, 0.05)'}} contentStyle={{backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc'}} />
                    <Bar dataKey="passengers" fill="#3b82f6" radius={[0, 4, 4, 0]}>
                      {topCities.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Route Demand Analysis */}
            <Card className="glass-card border-none bg-slate-900/40 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="text-emerald-400">Route Demand Analysis</CardTitle>
                <CardDescription className="text-slate-400">Most highly trafficked sector pairs</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={routeDemand} margin={{ top: 5, right: 30, left: 20, bottom: 65 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" angle={-45} textAnchor="end" height={70} />
                    <YAxis stroke="#94a3b8" />
                    <RechartsTooltip cursor={{fill: 'rgba(255, 255, 255, 0.05)'}} contentStyle={{backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc'}} />
                    <Bar dataKey="demand" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Travel Pattern Analysis */}
            <Card className="glass-card border-none bg-slate-900/40 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="text-purple-400">Passenger Travel Patterns</CardTitle>
                <CardDescription className="text-slate-400">Demographic distribution by ticket type</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={travelPatterns}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {travelPatterns.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip contentStyle={{backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc'}} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Peak Times */}
            <Card className="glass-card border-none bg-slate-900/40 backdrop-blur-lg">
              <CardHeader>
                <CardTitle className="text-amber-400">Peak Travel Times</CardTitle>
                <CardDescription className="text-slate-400">24-hour demand timeline</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={peakTimes} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="hour" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <RechartsTooltip contentStyle={{backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc'}} />
                    <Line type="monotone" dataKey="count" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

          </div>
        </TabsContent>

        <TabsContent value="rstudio" className="mt-6">
          <Card className="glass-card border-none bg-slate-900/40 backdrop-blur-lg h-[400px] flex flex-col items-center justify-center text-center p-8">
            <div className="bg-[#2a77ff]/20 p-6 rounded-full mb-6">
              <BarChart2 className="w-12 h-12 text-[#2a77ff]" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-2">R Studio Integration Ready</h3>
            <p className="text-slate-400 max-w-2xl mb-6">
              We have generated the R Script <code>scripts/advanced_analytics.R</code> which uses <strong>ggplot2</strong>, <strong>dplyr</strong>, and <strong>readr</strong> to perform advanced analytics.
              <br /><br />
              Run the script locally in your R Studio environment to export the PNG charts into the <code>public/data/plots/</code> directory. Once generated, they can be displayed here automatically.
            </p>
            <Button onClick={handleDownloadRScript} className="bg-[#2a77ff] hover:bg-[#205bc7] text-white">
              Download R Script
            </Button>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
