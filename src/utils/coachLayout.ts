import { CoachClass, CoachInfo, SeatInfo } from '../types/metro';

export function generateTrainCoaches(): CoachInfo[] {
  const coaches: CoachInfo[] = [];

  // Coach 1: Reserved Women's Coach
  coaches.push({
    coachNumber: 1,
    class: 'women',
    title: "Coach 1: Women's Reserved",
    capacity: 48,
    availableSeats: 18,
    crowdLevel: 'Moderate',
    amenities: ['Dedicated Women Security Marshals', 'Emergency Intercom', 'Expectant Mother Priority', 'CCTV Surveillance'],
    seats: generateSeatsForCoach(1, 'women', 48, 0.4),
  });

  // Coach 2: General AC (Front)
  coaches.push({
    coachNumber: 2,
    class: 'general',
    title: 'Coach 2: General AC (Front)',
    capacity: 52,
    availableSeats: 14,
    crowdLevel: 'High',
    amenities: ['Standard AC 22°C', 'Wheelchair Bay', 'Dynamic Route Map Display'],
    seats: generateSeatsForCoach(2, 'general', 52, 0.65),
  });

  // Coach 3: General AC (Mid Train)
  coaches.push({
    coachNumber: 3,
    class: 'general',
    title: 'Coach 3: General AC (Mid)',
    capacity: 52,
    availableSeats: 22,
    crowdLevel: 'Moderate',
    amenities: ['Standard AC 22°C', 'Luggage Rack', 'Digital Station Announcements'],
    seats: generateSeatsForCoach(3, 'general', 52, 0.5),
  });

  // Coach 4: General AC (Mid Train)
  coaches.push({
    coachNumber: 4,
    class: 'general',
    title: 'Coach 4: General AC (Mid-Rear)',
    capacity: 52,
    availableSeats: 8,
    crowdLevel: 'High',
    amenities: ['Standard AC 22°C', 'Priority Seating for Senior Citizens', 'USB Ports (Select)'],
    seats: generateSeatsForCoach(4, 'general', 52, 0.8),
  });

  // Coach 5: Priority / Accessible Coach
  coaches.push({
    coachNumber: 5,
    class: 'priority',
    title: 'Coach 5: Senior & Differently-Abled Priority',
    capacity: 44,
    availableSeats: 26,
    crowdLevel: 'Low',
    amenities: ['Wide Access Aisles', 'Braille Assistance', 'Hydraulic Level Boarding', 'Doctor on Call Access'],
    seats: generateSeatsForCoach(5, 'priority', 44, 0.35),
  });

  // Coach 6: Executive / AC Chair Car (Premium)
  coaches.push({
    coachNumber: 6,
    class: 'executive',
    title: 'Coach 6: Executive Lounge & Chair Car',
    capacity: 36,
    availableSeats: 19,
    crowdLevel: 'Low',
    amenities: ['Ergonomic High-Back Recliner', 'Dedicated 230V & USB Charging', 'Complimentary Metro Wi-Fi 6', 'Station Lounge Pass included'],
    seats: generateSeatsForCoach(6, 'executive', 36, 0.45),
  });

  return coaches;
}

function generateSeatsForCoach(
  coachNumber: number,
  coachClass: CoachClass,
  totalSeats: number,
  occupancyRatio: number
): SeatInfo[] {
  const seats: SeatInfo[] = [];
  const rows = Math.ceil(totalSeats / 4);
  const cols = coachClass === 'executive' ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C', 'D'];

  let count = 0;
  for (let r = 1; r <= rows; r++) {
    for (const c of cols) {
      if (count >= totalSeats) break;

      const isWindow = c === 'A' || c === 'D';
      const isAisle = c === 'B' || c === 'C';
      const isPrioritySeat = r === 1 || (r === 2 && (c === 'A' || c === 'B'));

      // Pseudo-random deterministic occupancy based on seat coordinates
      const seed = (coachNumber * 17 + r * 13 + c.charCodeAt(0)) % 100;
      const isOccupied = seed < occupancyRatio * 100;

      let priceModifier = 0;
      if (coachClass === 'executive') {
        priceModifier = isWindow ? 30 : 20;
      } else if (isWindow) {
        priceModifier = 5;
      }

      const features: string[] = [];
      if (isWindow) features.push('Scenic Window View');
      if (isAisle) features.push('Quick Exit Aisle');
      if (coachClass === 'executive') features.push('Recliner + Charging');
      if (isPrioritySeat) features.push('Priority Access');

      seats.push({
        id: `C${coachNumber}-${r}${c}`,
        coachNumber,
        coachClass,
        row: r,
        col: c,
        type: isPrioritySeat ? 'priority' : isWindow ? 'window' : 'aisle',
        isAvailable: !isOccupied,
        isReserved: isOccupied,
        priceModifier,
        features,
      });

      count++;
    }
  }

  return seats;
}
