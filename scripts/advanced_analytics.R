# advanced_analytics.R
# This script is meant to be run in RStudio.
# It generates professional visualizations for the Smart City Transport Ecosystem.

# Install required packages if not already installed
packages <- c("ggplot2", "dplyr", "readr", "lubridate", "tidyr")
new_packages <- packages[!(packages %in% installed.packages()[,"Package"])]
if(length(new_packages)) install.packages(new_packages)

library(dplyr)
library(readr)
library(ggplot2)
library(lubridate)

# Set working directory to the data folder
# setwd("path/to/smart-city-connect-main/public/data")
# For this script we assume relative path from the project root:
data_path <- "../public/data/ticket_booking.csv"

# Read data
bookings <- read_csv("ticket_booking.csv") # Please adjust if running directly in the data folder

# Clean and prepare data
bookings <- bookings %>%
  filter(Status == "Confirmed") %>%
  mutate(
    TravelHour = as.numeric(format(parse_date_time(TravelTime, orders = c("H:M", "HM")), "%H")),
    Route = paste(DistrictFrom, "-", DistrictTo)
  )

# 1. Top cities by passenger flow (Arrivals)
top_cities <- bookings %>%
  group_line(DistrictTo) %>%
  summarise(Passengers = n()) %>%
  arrange(desc(Passengers)) %>%
  slice(1:10)

p1 <- ggplot(top_cities, aes(x = reorder(DistrictTo, Passengers), y = Passengers, fill=Passengers)) +
  geom_bar(stat = "identity") +
  coord_flip() +
  theme_minimal() +
  labs(title = "Top 10 Cities by Passenger Arrivals", x = "City", y = "Total Passengers") +
  scale_fill_viridis_c()
ggsave("plots/top_cities_flow.png", plot = p1, width = 8, height = 6)

# 2. Route demand analysis
top_routes <- bookings %>%
  group_by(Route) %>%
  summarise(Demand = n()) %>%
  arrange(desc(Demand)) %>%
  slice(1:10)

p2 <- ggplot(top_routes, aes(x = reorder(Route, Demand), y = Demand, fill=Demand)) +
  geom_bar(stat = "identity") +
  coord_flip() +
  theme_minimal() +
  labs(title = "Top 10 High Demand Routes", x = "Route", y = "Number of Bookings") +
  scale_fill_viridis_c(option="magma")
ggsave("plots/route_demand.png", plot = p2, width = 8, height = 6)

# 3. Passenger travel pattern analysis (By Ticket Type)
patterns <- bookings %>%
  group_by(TicketType) %>%
  summarise(Count = n())

p3 <- ggplot(patterns, aes(x = "", y = Count, fill = TicketType)) +
  geom_bar(width = 1, stat = "identity") +
  coord_polar("y", start = 0) +
  theme_void() +
  labs(title = "Passenger Travel Pattern by Ticket Type") +
  scale_fill_brewer(palette = "Set3")
ggsave("plots/travel_patterns.png", plot = p3, width = 8, height = 6)

# 4. Peak travel times
peak_times <- bookings %>%
  group_by(TravelHour) %>%
  summarise(Count = n())

p4 <- ggplot(peak_times, drop_na(TravelHour), aes(x = TravelHour, y = Count)) +
  geom_line(color="steelblue", size=1.2) +
  geom_point(color="red", size=2) +
  theme_minimal() +
  labs(title = "Peak Travel Times", x = "Hour of Day (0-23)", y = "Number of Passengers") +
  scale_x_continuous(breaks = 0:23)
ggsave("plots/peak_times.png", plot = p4, width = 8, height = 6)

print("Export completed! All plots are saved in the 'plots' directory.")
