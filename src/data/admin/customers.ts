import { createDemoCollection } from "@/lib/admin/demo-storage";
import type { AdminCustomer } from "@/types/admin/customer";
import type { ShippingAddress } from "@/types/admin/order";

/** Fictional customers. Names, emails, phone numbers and GSTINs are made up. */

interface Seed {
  name: string;
  city: string;
  state: string;
  pin: string;
  line1: string;
  joined: string;
  notes?: string;
}

const retailSeeds: Seed[] = [
  { name: "Ananya Mehta", city: "Mumbai", state: "Maharashtra", pin: "400050", line1: "14, Sea Breeze Apartments, Bandra West", joined: "2025-02-11", notes: "Prefers silk sarees. Birthday in March." },
  { name: "Ritika Sharma", city: "Jaipur", state: "Rajasthan", pin: "302001", line1: "22, Pink City Colony, C-Scheme", joined: "2025-04-03", notes: "Bridal lehenga for sister (Dec 2026)." },
  { name: "Priya Nair", city: "Bengaluru", state: "Karnataka", pin: "560034", line1: "Flat 6B, Lakeview Residency, Koramangala", joined: "2025-05-19" },
  { name: "Kavya Reddy", city: "Hyderabad", state: "Telangana", pin: "500033", line1: "8-2-120, Road No. 10, Banjara Hills", joined: "2025-06-27", notes: "Repeat buyer — Kanjivaram & Paithani." },
  { name: "Shalini Iyer", city: "Chennai", state: "Tamil Nadu", pin: "600028", line1: "31, Greenways Road, R.A. Puram", joined: "2025-07-14" },
  { name: "Meera Kapoor", city: "New Delhi", state: "Delhi", pin: "110017", line1: "B-45, Malviya Nagar", joined: "2025-08-02" },
  { name: "Divya Pillai", city: "Kochi", state: "Kerala", pin: "682016", line1: "Palm Court, Marine Drive", joined: "2025-08-30" },
  { name: "Nisha Trivedi", city: "Ahmedabad", state: "Gujarat", pin: "380015", line1: "17, Satellite Heights, Jodhpur", joined: "2025-09-21" },
  { name: "Pooja Bansal", city: "Chandigarh", state: "Chandigarh", pin: "160017", line1: "SCO 112, Sector 17-C", joined: "2025-10-09" },
  { name: "Aditi Joshi", city: "Pune", state: "Maharashtra", pin: "411038", line1: "Row House 5, Kothrud", joined: "2025-10-28" },
  { name: "Sneha Banerjee", city: "Kolkata", state: "West Bengal", pin: "700019", line1: "9, Ballygunge Place", joined: "2025-11-16" },
  { name: "Ishita Agarwal", city: "Lucknow", state: "Uttar Pradesh", pin: "226010", line1: "12/4, Gomti Nagar Extension", joined: "2025-12-04", notes: "Likes pastel shades." },
  { name: "Neha Choudhary", city: "Indore", state: "Madhya Pradesh", pin: "452001", line1: "45, Vijay Nagar", joined: "2026-01-08" },
  { name: "Tanvi Deshmukh", city: "Nagpur", state: "Maharashtra", pin: "440010", line1: "Plot 22, Dharampeth", joined: "2026-01-29" },
  { name: "Simran Kaur", city: "Ludhiana", state: "Punjab", pin: "141001", line1: "House 301, Model Town", joined: "2026-02-17" },
  { name: "Harini Venkatesh", city: "Coimbatore", state: "Tamil Nadu", pin: "641002", line1: "55, Race Course Road", joined: "2026-03-12" },
  { name: "Aarti Saxena", city: "Bhopal", state: "Madhya Pradesh", pin: "462016", line1: "C-18, Arera Colony", joined: "2026-04-05" },
  { name: "Rhea Malhotra", city: "Gurugram", state: "Haryana", pin: "122002", line1: "Tower C, Golf Course Road", joined: "2026-05-23" },
  { name: "Sanjana Rao", city: "Visakhapatnam", state: "Andhra Pradesh", pin: "530002", line1: "40-5-12, Dwaraka Nagar", joined: "2026-06-30" },
  { name: "Mahima Gupta", city: "Surat", state: "Gujarat", pin: "395007", line1: "B-203, Adajan Residency", joined: "2026-08-08" },
  { name: "Lakshmi Menon", city: "Thiruvananthapuram", state: "Kerala", pin: "695004", line1: "TC 12/34, Pattom", joined: "2026-09-17" },
  { name: "Zoya Khan", city: "Hyderabad", state: "Telangana", pin: "500081", line1: "Villa 14, Madhapur", joined: "2026-10-14" },
  { name: "Aishwarya Patil", city: "Pune", state: "Maharashtra", pin: "411014", line1: "202, Viman Nagar", joined: "2026-11-03" },
  { name: "Bhavna Solanki", city: "Vadodara", state: "Gujarat", pin: "390007", line1: "21, Alkapuri Society", joined: "2026-11-21" },
];

interface WholesaleSeed extends Seed {
  business: string;
  contact: string;
  status?: "active" | "inactive";
}

const wholesaleSeeds: WholesaleSeed[] = [
  { business: "Rani Boutique", contact: "Rani Shah", name: "Rani Shah", city: "Surat", state: "Gujarat", pin: "395003", line1: "Shop 12, Silk Plaza, Ring Road", joined: "2025-03-10" },
  { business: "Kalyani Sarees", contact: "Kalyani Murthy", name: "Kalyani Murthy", city: "Hyderabad", state: "Telangana", pin: "500095", line1: "4-1-23, Sultan Bazaar", joined: "2025-04-22" },
  { business: "Meenakshi Silks", contact: "Meenakshi Sundaram", name: "Meenakshi Sundaram", city: "Chennai", state: "Tamil Nadu", pin: "600017", line1: "86, Usman Road, T. Nagar", joined: "2025-06-02" },
  { business: "Shree Ethnics", contact: "Mahendra Rathore", name: "Mahendra Rathore", city: "Jaipur", state: "Rajasthan", pin: "302003", line1: "G-9, Johari Bazaar", joined: "2025-07-19" },
  { business: "Banaras Weave House", contact: "Ravi Pandey", name: "Ravi Pandey", city: "Varanasi", state: "Uttar Pradesh", pin: "221001", line1: "D-52/13, Godowlia", joined: "2025-09-05" },
  { business: "Pinky Fashion Hub", contact: "Pinky Arora", name: "Pinky Arora", city: "Ludhiana", state: "Punjab", pin: "141008", line1: "SCF 40, Ghumar Mandi", joined: "2025-10-23" },
  { business: "Aarna Creations", contact: "Aarti Desai", name: "Aarti Desai", city: "Ahmedabad", state: "Gujarat", pin: "380009", line1: "301, Ratna Complex, C.G. Road", joined: "2026-01-14" },
  { business: "Royal Drapes", contact: "Farah Siddiqui", name: "Farah Siddiqui", city: "Lucknow", state: "Uttar Pradesh", pin: "226003", line1: "18, Hazratganj", joined: "2026-03-26" },
  { business: "Silk Route Emporium", contact: "Vikram Hegde", name: "Vikram Hegde", city: "Bengaluru", state: "Karnataka", pin: "560053", line1: "112, Chickpet Main Road", joined: "2026-06-11" },
  { business: "Nandini Boutique", contact: "Nandini Kulkarni", name: "Nandini Kulkarni", city: "Pune", state: "Maharashtra", pin: "411002", line1: "Shop 4, Laxmi Road", joined: "2026-08-19", status: "inactive" },
];

const STATE_CODE: Record<string, string> = {
  Gujarat: "24",
  Telangana: "36",
  "Tamil Nadu": "33",
  Rajasthan: "08",
  "Uttar Pradesh": "09",
  Punjab: "03",
  Karnataka: "29",
  Maharashtra: "27",
};

function phone(i: number, offset = 0): string {
  const a = 90000 + ((i * 7919 + offset * 1301) % 9999);
  const b = 10000 + ((i * 104729 + offset * 7) % 89999);
  return `+91 ${a} ${String(b).padStart(5, "0")}`;
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "");
}

function address(s: Seed, p: string): ShippingAddress {
  return { name: s.name, line1: s.line1, city: s.city, state: s.state, pin: s.pin, phone: p };
}

const retail: AdminCustomer[] = retailSeeds.map((s, i) => {
  const p = phone(i + 1);
  return {
    id: `CUS-${1001 + i}`,
    name: s.name,
    email: `${slug(s.name)}@example.com`,
    phone: p,
    type: "retail",
    joinedAt: s.joined,
    addresses: [address(s, p)],
    notes: s.notes ?? "",
    status: "active",
  };
});

const wholesale: AdminCustomer[] = wholesaleSeeds.map((s, i) => {
  const p = phone(i + 40, 3);
  return {
    id: `CUS-${2001 + i}`,
    name: s.name,
    email: `orders@${slug(s.business).replace(/\./g, "")}.example.in`,
    phone: p,
    type: "wholesale",
    joinedAt: s.joined,
    addresses: [address({ ...s, name: s.business }, p)],
    notes: "Wholesale account (demo).",
    businessName: s.business,
    contactPerson: s.contact,
    // Demo GSTIN: obviously fictional ("DEMO" in the PAN part).
    gstin: `${STATE_CODE[s.state] ?? "07"}DEMOA${String(1000 + i * 37).padStart(4, "0")}A1Z5`,
    status: s.status ?? "active",
  };
});

export const adminCustomerSeed: AdminCustomer[] = [...wholesale, ...retail].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));

export const customersDemo = createDemoCollection<AdminCustomer>("customers", adminCustomerSeed);

export function findCustomer(id: string): AdminCustomer | undefined {
  return adminCustomerSeed.find((c) => c.id === id);
}
