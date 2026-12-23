export interface DoctorMember {
  id: string;
  name: string;
  role: string;
  experience: string;
  specialties: string[];
  description: string;
  image?: string;
  imagePosition?: string;
  imageFit?: 'cover' | 'contain';
  icon?: string;
}

export const doctorsData: DoctorMember[] = [
  {
    id: "dr-prakash-owner",
    name: "Dr. Prakash Thakur",
    role: "Founder & Lead Dental Surgeon",
    experience: "15+ Years",
    specialties: ["Practice Management", "General Dentistry", "Complex Rehabilitations", "Patient Care"],
    description: "Dr. Prakash Thakur (Doctor Prakash Thakur) is the Founder & Lead Dental Surgeon at SHEKHAR DENTAL AND ORTHODONTIC CENTRE with over 15 years of clinical expertise, dedicated to bringing painless, ethical and world-class dental care to patients in Sagarpur, New Delhi.",
    image: "/images/dr-prakash-thakur.webp",
    imagePosition: "center center",
    imageFit: "contain",
    icon: "crown"
  },
  {
    id: "dr-vivek",
    name: "Dr. Vivek Shekhar",
    role: "Specialist Orthodontist",
    experience: "10+ Years",
    specialties: ["Braces Treatment", "Clear Aligners", "Bite Correction", "Jaw Alignment"],
    description: "Specialist in modern orthodontics, dedicated to creating aesthetic smiles and correcting malocclusion using cutting-edge ceramic brackets and invisible aligners.",
    image: "/gallery/dr.vivek.webp",
    imagePosition: "center 50%",
    icon: "teeth"
  },
  {
    id: "dr-tushar-kohli",
    name: "Dr. Tushar Kohli",
    role: "Endodontist & Root Canal Specialist",
    experience: "9+ Years",
    specialties: ["Rotary Root Canal Therapy", "Endodontic Surgery", "Pulp Treatment", "Tooth Preservation"],
    description: "Expert endodontist specializing in single-sitting painless root canals, re-RCT treatments, and tooth-saving micro-endodontic procedures.",
    icon: "stethoscope"
  },
  {
    id: "dr-prakash-consultant",
    name: "Dr. Prakash (Consultant)",
    role: "Senior Clinical Consultant",
    experience: "14+ Years",
    specialties: ["Treatment Planning", "Case Consultation", "Advanced Diagnostics", "Periodontal Care"],
    description: "Provides specialized guidance and comprehensive multidisciplinary treatment planning for intricate patient dental cases.",
    image: "/images/dr-prakash-thakur.webp",
    imagePosition: "center center",
    imageFit: "contain",
    icon: "stethoscope"
  }
];

export const teamStats = [
  { value: "6+", label: "Expert Dentists & Specialists" },
  { value: "50+", label: "Years Combined Experience" },
  { value: "5,000+", label: "Patients Successfully Treated" },
  { value: "99%", label: "Patient Satisfaction Rate" }
];
