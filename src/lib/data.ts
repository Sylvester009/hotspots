export type DemoService = {
  id: string;
  name: string;
  category: string;
  provider: string;
  description: string;
  price: number;
  durationMinutes: number;
  imageUrl: string;
};

export const demoServices: DemoService[] = [
  {
    id: "silk-press",
    name: "Silk press",
    category: "Hair styling",
    provider: "Glow Studio",
    description: "A smooth, glossy finish with movement and plenty of body.",
    price: 18000,
    durationMinutes: 90,
    imageUrl:
      "https://images.pexels.com/photos/5368629/pexels-photo-5368629.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    id: "soft-glam",
    name: "Soft glam",
    category: "Makeup",
    provider: "The Glow Room",
    description: "A fresh, polished look for your next special moment.",
    price: 25000,
    durationMinutes: 75,
    imageUrl:
      "https://images.pexels.com/photos/18305453/pexels-photo-18305453.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    id: "knotless-braids",
    name: "Knotless box braids",
    category: "Braids & locs",
    provider: "Crown & Coils",
    description: "Lightweight, neat braids finished with care and detail.",
    price: 45000,
    durationMinutes: 240,
    imageUrl:
      "https://images.pexels.com/photos/11515382/pexels-photo-11515382.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    id: "gel-manicure",
    name: "Signature gel manicure",
    category: "Nails",
    provider: "Studio Gel",
    description: "A tidy shape, cuticle care, and a long-lasting gel finish.",
    price: 8500,
    durationMinutes: 60,
    imageUrl:
      "https://images.pexels.com/photos/7755218/pexels-photo-7755218.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    id: "restorative-facial",
    name: "Restorative facial",
    category: "Facials & skincare",
    provider: "Skin Ritual",
    description: "A relaxing reset focused on comfort and a healthy glow.",
    price: 22000,
    durationMinutes: 60,
    imageUrl:
      "https://images.pexels.com/photos/36436444/pexels-photo-36436444.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    id: "classic-fade",
    name: "Classic fade",
    category: "Barbering",
    provider: "Heritage Grooming House",
    description: "A clean, tailored cut with a precise fade and finish.",
    price: 9000,
    durationMinutes: 45,
    imageUrl:
      "https://images.pexels.com/photos/7697228/pexels-photo-7697228.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    id: "bridal-makeup",
    name: "Bridal makeup",
    category: "Bridal & events",
    provider: "Bridal Bliss Atelier",
    description: "A considered, camera-ready look for your wedding day.",
    price: 65000,
    durationMinutes: 120,
    imageUrl:
      "https://images.pexels.com/photos/37339789/pexels-photo-37339789.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    id: "lash-lift",
    name: "Lash lift & tint",
    category: "Lashes & brows",
    provider: "Browhaus",
    description: "A soft lift and tint to bring out your natural lashes.",
    price: 15000,
    durationMinutes: 60,
    imageUrl:
      "https://images.pexels.com/photos/34930095/pexels-photo-34930095.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
];
