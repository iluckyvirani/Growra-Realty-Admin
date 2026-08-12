export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role:
    | "Senior Manager"
    | "Verification Specialist"
    | "Lead Coordinator"
    | "Sales Associate"
    | "Super Admin"
    | "Staff";
  department:
    | "Properties Verification"
    | "Inquiry Operations"
    | "Client Relations"
    | "Legal & Compliance"
    | "Administration"
    | "Operations";
  avatar?: string;
  activePropertiesAssigned: number;
  activeInquiriesAssigned: number;
  status: "Active" | "On Leave" | "Inactive";
  registeredDate?: string;
  lastLoginAt?: string | null;
}

export interface DealerAgency {
  id: string;
  agencyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  commissionRate: string;
  totalListingsSubmitted: number;
  approvedListings: number;
  city: string;
  status: "Verified Dealer" | "Pending Review" | "Suspended";
}

export interface AgentProfile {
  id: string;
  name: string;
  agencyName: string;
  email: string;
  phone: string;
  specialization: string;
  activeListingsCount: number;
  rating: number;
  status: "Active Agent" | "Inactive" | "Blocked";
  registeredDate: string;
  lastLoginAt?: string | null;
  city: string;
  address?: string;
  citiesServed: string[];
  experienceYears: number;
  reraId?: string;
  bio?: string;
  totalDealsClosed: number;
  documentsVerified: boolean;
  idVerificationStatus: "Verified" | "Pending Doc Verification" | "Rejected";
  accountStatus: "Active" | "Blocked";
  blockReason?: string;
  documents: PartnerDocument[];
  panLast4?: string;
  aadhaarLast4?: string;
  bankVerified: boolean;
}

export interface PropertyOwner {
  id: string;
  name: string;
  email: string;
  phone: string;
  idVerificationStatus: "Verified" | "Pending Doc Verification" | "Rejected";
  propertiesCount: number;
  portfolioValue: string;
  city: string;
  registeredDate: string;
  lastLoginAt?: string | null;
  address?: string;
  panLast4?: string;
  aadhaarLast4?: string;
  bankVerified: boolean;
  preferredContact: "Phone" | "Email" | "WhatsApp";
  notes?: string;
  accountStatus: "Active" | "Blocked";
  blockReason?: string;
  documents: PartnerDocument[];
}

export type PartnerDocType =
  | "Aadhaar"
  | "PAN"
  | "RERA"
  | "Title Deed"
  | "Tax Receipt"
  | "Bank Proof"
  | "Agency License"
  | "Other";

export type PartnerDocStatus = "Pending Review" | "Verified" | "Rejected";

export interface PartnerDocument {
  id: string;
  type: PartnerDocType;
  fileName: string;
  uploadedAt: string;
  status: PartnerDocStatus;
  note?: string;
  /** Mock preview URL */
  previewUrl?: string;
}

export interface EndUserBuyer {
  id: string;
  name: string;
  email: string;
  phone: string;
  preferredLocation: string;
  budgetRange: string;
  /** Property IDs the user saved / wishlisted on the website */
  savedPropertyIds: string[];
  savedWishlistCount: number;
  totalInquiriesSubmitted: number;
  registeredDate: string;
  lastLoginAt?: string | null;
  lastActiveAt?: string | null;
}

export interface PropertyAssignmentLog {
  id: string;
  staffId: string;
  staffName: string;
  assignedAt: string;
  assignedBy: string;
  status: "In Progress" | "Completed" | "Reassigned";
  completedAt?: string;
  note?: string;
}

export interface PropertyActivityLog {
  id: string;
  date: string;
  author: string;
  action: string;
  detail: string;
}

export type PropertyAvailability =
  | "Pending Verification"
  | "Live"
  | "Reserved"
  | "Sold"
  | "Rejected";

export type PropertyListingPurpose = "Buy" | "Rent" | "Commercial" | "Plot";

export type PropertyCategory =
  | "Apartment"
  | "Villa"
  | "Penthouse"
  | "Plot"
  | "Commercial"
  | "Office"
  | "Shop"
  | "PG";

export interface PropertyItem {
  id: string;
  title: string;
  description?: string;
  price: number;
  formattedPrice: string;
  pricePerSqft?: number;
  location: string;
  city: string;
  address?: string;
  state?: string;
  pincode?: string;
  /** @deprecated use category — kept for older UI bits */
  type: string;
  category: PropertyCategory;
  listingPurpose: PropertyListingPurpose;
  bedrooms: number;
  bathrooms: number;
  balconies?: number;
  areaSqft: number;
  carpetArea?: number;
  submitterType: "Admin" | "Dealer" | "Agent" | "Owner";
  submitterName: string;
  /** Links to AgentProfile / PropertyOwner / DealerAgency id when applicable */
  submitterId?: string;
  /** @deprecated use availability */
  approvalStatus: "Approved & Live" | "Pending Approval" | "Rejected / Requires Changes";
  availability: PropertyAvailability;
  assignedStaffId?: string;
  assignedStaffName?: string;
  verificationNotes: string[];
  assignmentHistory: PropertyAssignmentLog[];
  activityLogs: PropertyActivityLog[];
  image: string;
  images?: string[];
  videoUrl?: string;
  facing?: string;
  floors?: number;
  parking?: number;
  furnished?: string;
  possession?: string;
  constructionStatus?: string;
  amenities?: string[];
  tags?: string[];
  staffNote?: string;
  createdAt: string;
  isFeatured: boolean;
  /** Live map pin for admin / website detail pages */
  coordinates?: { lat: number; lng: number };
}

export interface InquiryLog {
  id?: string;
  date: string;
  author: string;
  text: string;
}

export interface PropertyInquiry {
  id: string;
  /** Links inquiry to EndUserBuyer when the lead came from a logged-in website user */
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocation: string;
  inquiryType: "Site Visit Request" | "Price Negotiation" | "General Info" | "Buying Intent";
  status: "New Lead" | "Assigned to Staff" | "In Discussion" | "Site Visit Scheduled" | "Closed Won" | "Closed Lost";
  priority: "High" | "Medium" | "Low";
  assignedStaffId?: string;
  assignedStaffName?: string;
  customerMessage: string;
  logs: InquiryLog[];
  createdAt: string;
}

export const INITIAL_STAFF: StaffMember[] = [
  {
    id: "ST-101",
    name: "Sarah Jenkins",
    email: "sarah.j@growra.com",
    phone: "+1 (555) 234-5678",
    role: "Verification Specialist",
    department: "Properties Verification",
    activePropertiesAssigned: 3,
    activeInquiriesAssigned: 4,
    status: "Active",
  },
  {
    id: "ST-102",
    name: "Marcus Vance",
    email: "marcus.v@growra.com",
    phone: "+1 (555) 345-6789",
    role: "Lead Coordinator",
    department: "Inquiry Operations",
    activePropertiesAssigned: 1,
    activeInquiriesAssigned: 7,
    status: "Active",
  },
  {
    id: "ST-103",
    name: "Elena Rostova",
    email: "elena.r@growra.com",
    phone: "+1 (555) 456-7890",
    role: "Senior Manager",
    department: "Client Relations",
    activePropertiesAssigned: 2,
    activeInquiriesAssigned: 5,
    status: "Active",
  },
  {
    id: "ST-104",
    name: "David Kim",
    email: "david.k@growra.com",
    phone: "+1 (555) 567-8901",
    role: "Sales Associate",
    department: "Inquiry Operations",
    activePropertiesAssigned: 0,
    activeInquiriesAssigned: 2,
    status: "Active",
  },
];

export const INITIAL_DEALERS: DealerAgency[] = [
  {
    id: "DLR-301",
    agencyName: "Apex Luxury Real Estate",
    contactPerson: "Robert Thorne",
    email: "r.thorne@apexluxury.com",
    phone: "+1 (555) 987-6543",
    commissionRate: "2.5%",
    totalListingsSubmitted: 18,
    approvedListings: 15,
    city: "New York",
    status: "Verified Dealer",
  },
  {
    id: "DLR-302",
    agencyName: "Golden Key Brokers",
    contactPerson: "Amanda Blake",
    email: "contact@goldenkey.com",
    phone: "+1 (555) 876-5432",
    commissionRate: "3.0%",
    totalListingsSubmitted: 12,
    approvedListings: 10,
    city: "Miami",
    status: "Verified Dealer",
  },
  {
    id: "DLR-303",
    agencyName: "Skyline Ventures Group",
    contactPerson: "Vikram Malhotra",
    email: "vikram@skylineventures.com",
    phone: "+1 (555) 765-4321",
    commissionRate: "2.0%",
    totalListingsSubmitted: 5,
    approvedListings: 3,
    city: "Los Angeles",
    status: "Pending Review",
  },
];

export const INITIAL_AGENTS: AgentProfile[] = [
  {
    id: "AGT-401",
    name: "Alexander Hayes",
    agencyName: "Apex Luxury Real Estate",
    email: "alexander.h@apexluxury.com",
    phone: "+91 98765 11223",
    specialization: "Penthouse & High-Rise Waterfront",
    activeListingsCount: 2,
    rating: 4.9,
    status: "Active Agent",
    registeredDate: "2025-08-12",
    city: "Noida",
    address: "Tower B, Sector 62, Noida",
    citiesServed: ["Noida", "Delhi NCR", "Greater Noida"],
    experienceYears: 9,
    reraId: "UPRERAAGT-401",
    bio: "Specializes in premium apartments and penthouses across Noida Expressway corridor.",
    totalDealsClosed: 42,
    documentsVerified: true,
    idVerificationStatus: "Verified",
    accountStatus: "Active",
    panLast4: "9A2X",
    aadhaarLast4: "1102",
    bankVerified: true,
    documents: [
      {
        id: "DOC-A1",
        type: "RERA",
        fileName: "UPRERAAGT-401.pdf",
        uploadedAt: "2025-08-12",
        status: "Verified",
        previewUrl: "https://images.unsplash.com/photo-1568667256549-094345857637?w=400",
      },
      {
        id: "DOC-A2",
        type: "PAN",
        fileName: "pan_alexander.pdf",
        uploadedAt: "2025-08-12",
        status: "Verified",
      },
      {
        id: "DOC-A3",
        type: "Agency License",
        fileName: "apex_license.pdf",
        uploadedAt: "2025-08-13",
        status: "Verified",
      },
    ],
  },
  {
    id: "AGT-402",
    name: "Sophia Martinez",
    agencyName: "Golden Key Brokers",
    email: "sophia.m@goldenkey.com",
    phone: "+91 98765 22334",
    specialization: "Gated Suburban Estates & Villas",
    activeListingsCount: 1,
    rating: 4.8,
    status: "Active Agent",
    registeredDate: "2025-10-03",
    city: "Agra",
    address: "Civil Lines, Agra",
    citiesServed: ["Agra", "Mathura"],
    experienceYears: 6,
    reraId: "UPRERAAGT-402",
    bio: "Villa and plot specialist for Agra residential buyers.",
    totalDealsClosed: 28,
    documentsVerified: true,
    idVerificationStatus: "Verified",
    accountStatus: "Active",
    panLast4: "3B8K",
    aadhaarLast4: "7741",
    bankVerified: true,
    documents: [
      {
        id: "DOC-A4",
        type: "RERA",
        fileName: "UPRERAAGT-402.pdf",
        uploadedAt: "2025-10-03",
        status: "Verified",
      },
      {
        id: "DOC-A5",
        type: "Aadhaar",
        fileName: "aadhaar_sophia.pdf",
        uploadedAt: "2025-10-04",
        status: "Verified",
      },
    ],
  },
  {
    id: "AGT-403",
    name: "Julian Sterling",
    agencyName: "Independent Agent",
    email: "julian@sterlingrealty.com",
    phone: "+91 98765 33445",
    specialization: "Commercial Land & Mixed Use",
    activeListingsCount: 0,
    rating: 4.7,
    status: "Active Agent",
    registeredDate: "2026-01-20",
    city: "Mumbai",
    address: "Andheri East, Mumbai",
    citiesServed: ["Mumbai", "Thane"],
    experienceYears: 11,
    reraId: "MHARERAAGT-403",
    bio: "Commercial land and mixed-use advisory for investors.",
    totalDealsClosed: 19,
    documentsVerified: false,
    idVerificationStatus: "Pending Doc Verification",
    accountStatus: "Active",
    bankVerified: false,
    documents: [
      {
        id: "DOC-A6",
        type: "RERA",
        fileName: "MHARERAAGT-403.pdf",
        uploadedAt: "2026-01-20",
        status: "Pending Review",
      },
      {
        id: "DOC-A7",
        type: "PAN",
        fileName: "pan_julian.pdf",
        uploadedAt: "2026-01-21",
        status: "Pending Review",
      },
    ],
  },
];

export const INITIAL_OWNERS: PropertyOwner[] = [
  {
    id: "OWN-501",
    name: "Harrison Vance Sr.",
    email: "hvance@vanceholdings.com",
    phone: "+91 98765 66778",
    idVerificationStatus: "Verified",
    propertiesCount: 1,
    portfolioValue: "₹6.5 Cr+",
    city: "Agra",
    registeredDate: "2025-06-18",
    address: "Fatehabad Road, Agra",
    panLast4: "8K2P",
    aadhaarLast4: "4421",
    bankVerified: true,
    preferredContact: "WhatsApp",
    notes: "Prefers weekend site visits. Portfolio focused on villa inventory.",
    accountStatus: "Active",
    documents: [
      {
        id: "DOC-O1",
        type: "Aadhaar",
        fileName: "aadhaar_harrison.pdf",
        uploadedAt: "2025-06-18",
        status: "Verified",
      },
      {
        id: "DOC-O2",
        type: "PAN",
        fileName: "pan_harrison.pdf",
        uploadedAt: "2025-06-18",
        status: "Verified",
      },
      {
        id: "DOC-O3",
        type: "Title Deed",
        fileName: "belair_title_deed.pdf",
        uploadedAt: "2025-06-20",
        status: "Verified",
      },
      {
        id: "DOC-O4",
        type: "Bank Proof",
        fileName: "bank_passbook.pdf",
        uploadedAt: "2025-06-21",
        status: "Verified",
      },
    ],
  },
  {
    id: "OWN-502",
    name: "Claire Montgomery",
    email: "claire.m@montgomery.io",
    phone: "+91 98765 77889",
    idVerificationStatus: "Verified",
    propertiesCount: 1,
    portfolioValue: "₹4.2 Cr",
    city: "Noida",
    registeredDate: "2025-11-02",
    address: "Sector 150, Noida",
    panLast4: "1Q9M",
    aadhaarLast4: "8803",
    bankVerified: true,
    preferredContact: "Email",
    notes: "Corporate lessor — prefers written offers only.",
    accountStatus: "Active",
    documents: [
      {
        id: "DOC-O5",
        type: "Aadhaar",
        fileName: "aadhaar_claire.pdf",
        uploadedAt: "2025-11-02",
        status: "Verified",
      },
      {
        id: "DOC-O6",
        type: "PAN",
        fileName: "pan_claire.pdf",
        uploadedAt: "2025-11-02",
        status: "Verified",
      },
      {
        id: "DOC-O7",
        type: "Tax Receipt",
        fileName: "property_tax_2025.pdf",
        uploadedAt: "2025-11-05",
        status: "Verified",
      },
    ],
  },
  {
    id: "OWN-503",
    name: "Liam O'Connor",
    email: "liam.oc@oconnordesign.com",
    phone: "+91 98765 88990",
    idVerificationStatus: "Pending Doc Verification",
    propertiesCount: 0,
    portfolioValue: "₹0",
    city: "Delhi NCR",
    registeredDate: "2026-02-28",
    address: "Saket, New Delhi",
    panLast4: "4T7L",
    bankVerified: false,
    preferredContact: "Phone",
    notes: "Awaiting Aadhaar + title deed upload before first listing goes live.",
    accountStatus: "Active",
    documents: [
      {
        id: "DOC-O8",
        type: "PAN",
        fileName: "pan_liam.pdf",
        uploadedAt: "2026-02-28",
        status: "Verified",
      },
      {
        id: "DOC-O9",
        type: "Aadhaar",
        fileName: "aadhaar_liam.pdf",
        uploadedAt: "2026-03-01",
        status: "Pending Review",
        note: "Blurry scan — request clearer copy",
      },
    ],
  },
];

export const INITIAL_USERS: EndUserBuyer[] = [
  {
    id: "USR-601",
    name: "Jonathan Reed",
    email: "jonathan.reed@techcorp.io",
    phone: "+1 (555) 444-5566",
    preferredLocation: "Noida / Delhi NCR",
    budgetRange: "₹2.5 Cr - ₹7 Cr",
    savedPropertyIds: ["PROP-1001", "PROP-1002", "PROP-1004", "PROP-1005"],
    savedWishlistCount: 4,
    totalInquiriesSubmitted: 3,
    registeredDate: "2026-01-14",
    lastActiveAt: "2026-03-28",
  },
  {
    id: "USR-602",
    name: "Beatriz Santos",
    email: "bsantos@globalventures.com",
    phone: "+1 (555) 555-6677",
    preferredLocation: "Mumbai",
    budgetRange: "₹4 Cr - ₹9 Cr",
    savedPropertyIds: ["PROP-1002", "PROP-1003", "PROP-1006"],
    savedWishlistCount: 3,
    totalInquiriesSubmitted: 3,
    registeredDate: "2026-02-02",
    lastActiveAt: "2026-03-30",
  },
  {
    id: "USR-603",
    name: "Dr. Evelyn Wright",
    email: "evelyn.wright@healthmed.org",
    phone: "+1 (555) 666-7788",
    preferredLocation: "Agra",
    budgetRange: "₹50 Lakh - ₹2 Cr",
    savedPropertyIds: ["PROP-1003", "PROP-1005"],
    savedWishlistCount: 2,
    totalInquiriesSubmitted: 2,
    registeredDate: "2026-02-18",
    lastActiveAt: "2026-03-22",
  },
];

export const INITIAL_PROPERTIES: PropertyItem[] = [
  {
    id: "PROP-1001",
    title: "The Grand Horizon Waterfront Estate",
    price: 64500000,
    formattedPrice: "₹6.45 Cr",
    location: "Sector 150, Yamuna Expressway",
    city: "Noida",
    type: "Luxury Villa",
    category: "Villa",
    listingPurpose: "Buy",
    bedrooms: 6,
    bathrooms: 7,
    areaSqft: 7800,
    submitterType: "Dealer",
    submitterName: "Apex Luxury Real Estate",
    submitterId: "DLR-301",
    approvalStatus: "Approved & Live",
    availability: "Live",
    assignedStaffId: "ST-101",
    assignedStaffName: "Sarah Jenkins",
    coordinates: { lat: 28.4229, lng: 77.4895 },
    verificationNotes: [
      "Physical site inspection verified on 2026-01-20.",
      "Title deed and tax clearance documents verified by legal department.",
    ],
    assignmentHistory: [
      {
        id: "AH-1",
        staffId: "ST-101",
        staffName: "Sarah Jenkins",
        assignedAt: "2026-01-19 10:00 AM",
        assignedBy: "System Admin",
        status: "Completed",
        completedAt: "2026-01-20 04:30 PM",
        note: "Site visit + document verification completed.",
      },
    ],
    activityLogs: [
      {
        id: "AL-1",
        date: "2026-01-18 09:12 AM",
        author: "System",
        action: "Submitted",
        detail: "Listing submitted by Dealer Apex Luxury Real Estate.",
      },
      {
        id: "AL-2",
        date: "2026-01-19 10:00 AM",
        author: "System Admin",
        action: "Assigned",
        detail: "Assigned to Sarah Jenkins for verification.",
      },
      {
        id: "AL-3",
        date: "2026-01-20 04:30 PM",
        author: "Sarah Jenkins",
        action: "Completed",
        detail: "Verification completed. Ready for approval.",
      },
      {
        id: "AL-4",
        date: "2026-01-20 05:00 PM",
        author: "System Admin",
        action: "Status",
        detail: "Availability set to Live. Marked Featured.",
      },
    ],
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-01-18",
    isFeatured: true,
  },
  {
    id: "PROP-1002",
    title: "Skyline Imperial Penthouse",
    price: 37000000,
    formattedPrice: "₹3.70 Cr",
    location: "Sector 100",
    city: "Noida",
    type: "Penthouse",
    category: "Penthouse",
    listingPurpose: "Buy",
    bedrooms: 4,
    bathrooms: 5,
    areaSqft: 5400,
    submitterType: "Agent",
    submitterName: "Alexander Hayes",
    submitterId: "AGT-401",
    approvalStatus: "Pending Approval",
    availability: "Pending Verification",
    assignedStaffId: "ST-101",
    assignedStaffName: "Sarah Jenkins",
    coordinates: { lat: 28.5355, lng: 77.391 },
    verificationNotes: [
      "Assigned to Sarah Jenkins for architectural blueprints & occupancy license check.",
    ],
    assignmentHistory: [
      {
        id: "AH-2",
        staffId: "ST-101",
        staffName: "Sarah Jenkins",
        assignedAt: "2026-02-01 11:20 AM",
        assignedBy: "System Admin",
        status: "In Progress",
        note: "Blueprint & RERA check in progress.",
      },
    ],
    activityLogs: [
      {
        id: "AL-5",
        date: "2026-02-01 09:00 AM",
        author: "System",
        action: "Submitted",
        detail: "Submitted by Agent Alexander Hayes.",
      },
      {
        id: "AL-6",
        date: "2026-02-01 11:20 AM",
        author: "System Admin",
        action: "Assigned",
        detail: "Assigned to Sarah Jenkins for verification.",
      },
    ],
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-02-01",
    isFeatured: false,
  },
  {
    id: "PROP-1003",
    title: "Taj Vista Independent Villa",
    price: 12500000,
    formattedPrice: "₹1.25 Cr",
    location: "Sikandra, NH-19",
    city: "Agra",
    type: "Luxury Villa",
    category: "Villa",
    listingPurpose: "Buy",
    bedrooms: 4,
    bathrooms: 4,
    areaSqft: 2600,
    submitterType: "Owner",
    submitterName: "Harrison Vance Sr.",
    submitterId: "OWN-501",
    approvalStatus: "Pending Approval",
    availability: "Pending Verification",
    coordinates: { lat: 27.2165, lng: 77.9505 },
    verificationNotes: [
      "Submitted by Owner. Needs staff assignment for verification.",
    ],
    assignmentHistory: [],
    activityLogs: [
      {
        id: "AL-7",
        date: "2026-02-04 02:15 PM",
        author: "System",
        action: "Submitted",
        detail: "Owner submission awaiting staff assignment.",
      },
    ],
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-02-04",
    isFeatured: false,
  },
  {
    id: "PROP-1004",
    title: "Growra Central Commercial Tower Suites",
    price: 42000000,
    formattedPrice: "₹4.20 Cr",
    location: "Sector 62, IT Park",
    city: "Noida",
    type: "Commercial Space",
    category: "Commercial",
    listingPurpose: "Commercial",
    bedrooms: 0,
    bathrooms: 4,
    areaSqft: 8500,
    submitterType: "Admin",
    submitterName: "System Super Admin",
    submitterId: undefined,
    approvalStatus: "Approved & Live",
    availability: "Live",
    assignedStaffId: "ST-103",
    assignedStaffName: "Elena Rostova",
    coordinates: { lat: 28.627, lng: 77.3649 },
    verificationNotes: [
      "Created directly by Admin. Automatically verified & live on public website.",
    ],
    assignmentHistory: [
      {
        id: "AH-3",
        staffId: "ST-103",
        staffName: "Elena Rostova",
        assignedAt: "2026-01-10 12:00 PM",
        assignedBy: "System Admin",
        status: "Completed",
        completedAt: "2026-01-10 01:00 PM",
        note: "Admin listing — quick compliance check.",
      },
    ],
    activityLogs: [
      {
        id: "AL-8",
        date: "2026-01-10 11:45 AM",
        author: "System Admin",
        action: "Created",
        detail: "Admin direct listing — auto Live.",
      },
      {
        id: "AL-9",
        date: "2026-01-10 12:00 PM",
        author: "System Admin",
        action: "Assigned",
        detail: "Compliance check assigned to Elena Rostova.",
      },
      {
        id: "AL-10",
        date: "2026-01-10 01:00 PM",
        author: "Elena Rostova",
        action: "Completed",
        detail: "Compliance check completed.",
      },
    ],
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-01-10",
    isFeatured: true,
  },
  {
    id: "PROP-1005",
    title: "Kamla Nagar Residential Plot",
    price: 3500000,
    formattedPrice: "₹35 Lakh",
    location: "Kamla Nagar Extension",
    city: "Agra",
    type: "Plot Land",
    category: "Plot",
    listingPurpose: "Plot",
    bedrooms: 0,
    bathrooms: 0,
    areaSqft: 1250,
    submitterType: "Owner",
    submitterName: "Claire Montgomery",
    submitterId: "OWN-502",
    approvalStatus: "Approved & Live",
    availability: "Reserved",
    assignedStaffId: "ST-102",
    assignedStaffName: "Marcus Vance",
    coordinates: { lat: 27.1982, lng: 78.007 },
    verificationNotes: ["Plot survey verified. Token amount received — marked Reserved."],
    assignmentHistory: [
      {
        id: "AH-4",
        staffId: "ST-102",
        staffName: "Marcus Vance",
        assignedAt: "2026-02-02 09:00 AM",
        assignedBy: "System Admin",
        status: "Completed",
        completedAt: "2026-02-03 03:00 PM",
        note: "Buyer token received. Marked reserved.",
      },
    ],
    activityLogs: [
      {
        id: "AL-11",
        date: "2026-02-01 04:00 PM",
        author: "System",
        action: "Submitted",
        detail: "Plot listing submitted by owner Claire Montgomery.",
      },
      {
        id: "AL-12",
        date: "2026-02-02 09:00 AM",
        author: "System Admin",
        action: "Assigned",
        detail: "Assigned to Marcus Vance.",
      },
      {
        id: "AL-13",
        date: "2026-02-03 03:00 PM",
        author: "Marcus Vance",
        action: "Status",
        detail: "Availability changed to Reserved.",
      },
    ],
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-02-01",
    isFeatured: false,
  },
  {
    id: "PROP-1006",
    title: "Orbit Studio for Rent — Sector 62",
    price: 28000,
    formattedPrice: "₹28,000/mo",
    location: "Electronic City, Sector 62",
    city: "Noida",
    type: "Studio",
    category: "Apartment",
    listingPurpose: "Rent",
    bedrooms: 1,
    bathrooms: 1,
    areaSqft: 520,
    submitterType: "Agent",
    submitterName: "Alexander Hayes",
    submitterId: "AGT-401",
    approvalStatus: "Approved & Live",
    availability: "Sold",
    assignedStaffId: "ST-103",
    assignedStaffName: "Elena Rostova",
    coordinates: { lat: 28.6289, lng: 77.3645 },
    verificationNotes: ["Tenant agreement closed. Marked Sold/Rented out."],
    assignmentHistory: [
      {
        id: "AH-5",
        staffId: "ST-103",
        staffName: "Elena Rostova",
        assignedAt: "2026-01-25 10:00 AM",
        assignedBy: "System Admin",
        status: "Completed",
        completedAt: "2026-02-05 06:00 PM",
        note: "Lease signed with tenant.",
      },
    ],
    activityLogs: [
      {
        id: "AL-14",
        date: "2026-01-22 11:00 AM",
        author: "System",
        action: "Submitted",
        detail: "Rent listing submitted by agent.",
      },
      {
        id: "AL-15",
        date: "2026-02-05 06:00 PM",
        author: "Elena Rostova",
        action: "Status",
        detail: "Availability set to Sold (rented).",
      },
    ],
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
    createdAt: "2026-01-22",
    isFeatured: false,
  },
];

export const INITIAL_INQUIRIES: PropertyInquiry[] = [
  {
    id: "INQ-9001",
    userId: "USR-601",
    customerName: "Jonathan Reed",
    customerEmail: "jonathan.reed@techcorp.io",
    customerPhone: "+1 (555) 444-5566",
    propertyId: "PROP-1001",
    propertyTitle: "The Grand Horizon Waterfront Estate",
    propertyLocation: "Noida",
    inquiryType: "Site Visit Request",
    status: "Site Visit Scheduled",
    priority: "High",
    assignedStaffId: "ST-102",
    assignedStaffName: "Marcus Vance",
    customerMessage:
      "Hi Growra Team, I would like to schedule a private site tour for this waterfront villa this Friday at 3 PM. I am pre-approved.",
    logs: [
      {
        date: "2026-02-05 10:15 AM",
        author: "System Admin",
        text: "Inquiry received from website. Routed to Admin queue.",
      },
      {
        date: "2026-02-05 11:30 AM",
        author: "System Admin",
        text: "Assigned inquiry to Staff member Marcus Vance.",
      },
      {
        date: "2026-02-05 02:00 PM",
        author: "Marcus Vance",
        text: "Contacted Mr. Reed. Confirmed site tour for Friday 3 PM.",
      },
    ],
    createdAt: "2026-02-05",
  },
  {
    id: "INQ-9002",
    userId: "USR-602",
    customerName: "Beatriz Santos",
    customerEmail: "bsantos@globalventures.com",
    customerPhone: "+1 (555) 555-6677",
    propertyId: "PROP-1002",
    propertyTitle: "Skyline Imperial Penthouse",
    propertyLocation: "Mumbai",
    inquiryType: "Price Negotiation",
    status: "New Lead",
    priority: "High",
    assignedStaffId: undefined,
    assignedStaffName: undefined,
    customerMessage:
      "Interested in buying the penthouse. Is the seller open to an all-cash offer with a 14-day escrow window?",
    logs: [
      {
        date: "2026-02-06 08:45 AM",
        author: "System Admin",
        text: "New high-priority offer inquiry received. Pending staff assignment.",
      },
    ],
    createdAt: "2026-02-06",
  },
  {
    id: "INQ-9003",
    userId: "USR-603",
    customerName: "Dr. Evelyn Wright",
    customerEmail: "evelyn.wright@healthmed.org",
    customerPhone: "+1 (555) 666-7788",
    propertyId: "PROP-1003",
    propertyTitle: "Bel-Air Modern Architectural Haven",
    propertyLocation: "Agra",
    inquiryType: "Buying Intent",
    status: "In Discussion",
    priority: "Medium",
    assignedStaffId: "ST-103",
    assignedStaffName: "Elena Rostova",
    customerMessage:
      "Requesting structural floor plans and property tax breakdown before placing a formal offer.",
    logs: [
      {
        date: "2026-02-04 04:20 PM",
        author: "Elena Rostova",
        text: "Sent preliminary brochure and tax documentation to Dr. Wright.",
      },
    ],
    createdAt: "2026-02-04",
  },
  {
    id: "INQ-9004",
    userId: "USR-601",
    customerName: "Jonathan Reed",
    customerEmail: "jonathan.reed@techcorp.io",
    customerPhone: "+1 (555) 444-5566",
    propertyId: "PROP-1004",
    propertyTitle: "Growra Central Commercial Tower Suites",
    propertyLocation: "Noida",
    inquiryType: "General Info",
    status: "Closed Won",
    priority: "Medium",
    assignedStaffId: "ST-101",
    assignedStaffName: "Sarah Jenkins",
    customerMessage: "Need carpet area, maintenance charges, and possession timeline for this suite.",
    logs: [
      {
        date: "2026-02-12 09:10 AM",
        author: "System Admin",
        text: "Inquiry received from user wishlist page.",
      },
      {
        date: "2026-02-12 11:00 AM",
        author: "Sarah Jenkins",
        text: "Shared brochure and maintenance sheet. User confirmed interest.",
      },
      {
        date: "2026-02-20 04:00 PM",
        author: "Sarah Jenkins",
        text: "Deal closed — booking token received.",
      },
    ],
    createdAt: "2026-02-12",
  },
  {
    id: "INQ-9005",
    userId: "USR-601",
    customerName: "Jonathan Reed",
    customerEmail: "jonathan.reed@techcorp.io",
    customerPhone: "+1 (555) 444-5566",
    propertyId: "PROP-1005",
    propertyTitle: "Kamla Nagar Residential Plot",
    propertyLocation: "Agra",
    inquiryType: "Buying Intent",
    status: "Closed Lost",
    priority: "Low",
    assignedStaffId: "ST-102",
    assignedStaffName: "Marcus Vance",
    customerMessage: "Checking FSI and circle rate for this residential plot.",
    logs: [
      {
        date: "2026-03-01 10:00 AM",
        author: "Marcus Vance",
        text: "Shared FSI note. User deferred — budget diverted to residential.",
      },
    ],
    createdAt: "2026-03-01",
  },
  {
    id: "INQ-9006",
    userId: "USR-602",
    customerName: "Beatriz Santos",
    customerEmail: "bsantos@globalventures.com",
    customerPhone: "+1 (555) 555-6677",
    propertyId: "PROP-1006",
    propertyTitle: "Orbit Studio for Rent — Sector 62",
    propertyLocation: "Noida",
    inquiryType: "Site Visit Request",
    status: "Assigned to Staff",
    priority: "High",
    assignedStaffId: "ST-103",
    assignedStaffName: "Elena Rostova",
    customerMessage: "Please arrange a weekend site visit for this rental studio.",
    logs: [
      {
        date: "2026-03-15 01:20 PM",
        author: "System Admin",
        text: "Assigned to Elena Rostova for weekend coordination.",
      },
    ],
    createdAt: "2026-03-15",
  },
  {
    id: "INQ-9007",
    userId: "USR-602",
    customerName: "Beatriz Santos",
    customerEmail: "bsantos@globalventures.com",
    customerPhone: "+1 (555) 555-6677",
    propertyId: "PROP-1003",
    propertyTitle: "Bel-Air Modern Architectural Haven",
    propertyLocation: "Agra",
    inquiryType: "General Info",
    status: "In Discussion",
    priority: "Medium",
    assignedStaffId: "ST-101",
    assignedStaffName: "Sarah Jenkins",
    customerMessage: "Also comparing this Agra villa as a second home. Need rental yield estimate.",
    logs: [
      {
        date: "2026-03-18 05:40 PM",
        author: "Sarah Jenkins",
        text: "Shared rental comps for nearby villas.",
      },
    ],
    createdAt: "2026-03-18",
  },
  {
    id: "INQ-9008",
    userId: "USR-603",
    customerName: "Dr. Evelyn Wright",
    customerEmail: "evelyn.wright@healthmed.org",
    customerPhone: "+1 (555) 666-7788",
    propertyId: "PROP-1005",
    propertyTitle: "Kamla Nagar Residential Plot",
    propertyLocation: "Agra",
    inquiryType: "Price Negotiation",
    status: "New Lead",
    priority: "Medium",
    customerMessage: "Looking for an investment plot under ₹50 Lakh. Is the seller flexible on price?",
    logs: [
      {
        date: "2026-03-22 09:05 AM",
        author: "System Admin",
        text: "Inquiry from website property page. Awaiting assignment.",
      },
    ],
    createdAt: "2026-03-22",
  },
];

function visitDateOffset(daysFromToday: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().slice(0, 10);
}

export type SiteVisitType = "Site Visit" | "Office Meeting" | "Video Call" | "Callback";
export type SiteVisitStatus =
  | "Scheduled"
  | "Confirmed"
  | "Completed"
  | "No-show"
  | "Cancelled"
  | "Rescheduled";
export type SiteVisitLocationType = "Property" | "Office" | "Video" | "Phone";

export interface SiteVisit {
  id: string;
  title: string;
  type: SiteVisitType;
  status: SiteVisitStatus;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm 24h */
  time: string;
  durationMinutes: number;
  locationType: SiteVisitLocationType;
  locationLabel: string;
  propertyId?: string;
  propertyTitle?: string;
  inquiryId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  staffId: string;
  staffName: string;
  notes?: string;
  reminderHoursBefore: number[];
  createdAt: string;
  completedAt?: string;
  outcomeNote?: string;
}

export const INITIAL_VISITS: SiteVisit[] = [
  {
    id: "VIS-7001",
    title: "Site tour — Grand Horizon Estate",
    type: "Site Visit",
    status: "Confirmed",
    date: visitDateOffset(0),
    time: "11:00",
    durationMinutes: 60,
    locationType: "Property",
    locationLabel: "Sector 150, Yamuna Expressway, Noida",
    propertyId: "PROP-1001",
    propertyTitle: "The Grand Horizon Waterfront Estate",
    inquiryId: "INQ-9001",
    customerName: "Jonathan Reed",
    customerPhone: "+1 (555) 444-5566",
    customerEmail: "jonathan.reed@techcorp.io",
    staffId: "ST-102",
    staffName: "Marcus Vance",
    notes: "Client pre-approved. Bring brochure + parking gate pass.",
    reminderHoursBefore: [24, 1],
    createdAt: visitDateOffset(-2),
  },
  {
    id: "VIS-7002",
    title: "Video walkthrough — Skyline Penthouse",
    type: "Video Call",
    status: "Scheduled",
    date: visitDateOffset(0),
    time: "16:30",
    durationMinutes: 30,
    locationType: "Video",
    locationLabel: "Google Meet — link in notes",
    propertyId: "PROP-1002",
    propertyTitle: "Skyline Imperial Penthouse",
    inquiryId: "INQ-9002",
    customerName: "Beatriz Santos",
    customerPhone: "+1 (555) 555-6677",
    customerEmail: "bsantos@globalventures.com",
    staffId: "ST-103",
    staffName: "Elena Rostova",
    notes: "Meet link: meet.google.com/growra-demo",
    reminderHoursBefore: [1],
    createdAt: visitDateOffset(-1),
  },
  {
    id: "VIS-7003",
    title: "Office meeting — Bel-Air villa offer",
    type: "Office Meeting",
    status: "Scheduled",
    date: visitDateOffset(1),
    time: "10:00",
    durationMinutes: 45,
    locationType: "Office",
    locationLabel: "Growra Tower, Sector 62, Noida — Conf Room A",
    propertyId: "PROP-1003",
    propertyTitle: "Bel-Air Modern Architectural Haven",
    inquiryId: "INQ-9003",
    customerName: "Dr. Evelyn Wright",
    customerPhone: "+1 (555) 666-7788",
    customerEmail: "evelyn.wright@healthmed.org",
    staffId: "ST-103",
    staffName: "Elena Rostova",
    notes: "Bring floor plans and tax sheet.",
    reminderHoursBefore: [24, 1],
    createdAt: visitDateOffset(-3),
  },
  {
    id: "VIS-7004",
    title: "Site visit — Orbit Studio rental",
    type: "Site Visit",
    status: "Scheduled",
    date: visitDateOffset(2),
    time: "15:00",
    durationMinutes: 40,
    locationType: "Property",
    locationLabel: "Electronic City, Sector 62, Noida",
    propertyId: "PROP-1006",
    propertyTitle: "Orbit Studio for Rent — Sector 62",
    inquiryId: "INQ-9006",
    customerName: "Beatriz Santos",
    customerPhone: "+1 (555) 555-6677",
    customerEmail: "bsantos@globalventures.com",
    staffId: "ST-103",
    staffName: "Elena Rostova",
    reminderHoursBefore: [24],
    createdAt: visitDateOffset(-1),
  },
  {
    id: "VIS-7005",
    title: "Callback — plot price negotiation",
    type: "Callback",
    status: "Completed",
    date: visitDateOffset(-1),
    time: "09:30",
    durationMinutes: 15,
    locationType: "Phone",
    locationLabel: "Phone call",
    propertyId: "PROP-1005",
    propertyTitle: "Kamla Nagar Residential Plot",
    inquiryId: "INQ-9008",
    customerName: "Dr. Evelyn Wright",
    customerPhone: "+1 (555) 666-7788",
    staffId: "ST-101",
    staffName: "Sarah Jenkins",
    notes: "Discussed circle rate.",
    reminderHoursBefore: [1],
    createdAt: visitDateOffset(-2),
    completedAt: visitDateOffset(-1),
    outcomeNote: "Buyer wants revised offer in writing by Friday.",
  },
  {
    id: "VIS-7006",
    title: "Site visit — Commercial tower suite",
    type: "Site Visit",
    status: "No-show",
    date: visitDateOffset(-2),
    time: "14:00",
    durationMinutes: 45,
    locationType: "Property",
    locationLabel: "Growra Central, Noida",
    propertyId: "PROP-1004",
    propertyTitle: "Growra Central Commercial Tower Suites",
    inquiryId: "INQ-9004",
    customerName: "Jonathan Reed",
    customerPhone: "+1 (555) 444-5566",
    staffId: "ST-101",
    staffName: "Sarah Jenkins",
    reminderHoursBefore: [24, 1],
    createdAt: visitDateOffset(-4),
    outcomeNote: "Client did not arrive. Reschedule pending.",
  },
];

/** Live chat threads from Owner / Agent portal → Growra admin */
export type ChatPartnerRole = "Owner" | "Agent";
export type ChatMessageFrom = "partner" | "admin";

export interface LiveChatMessage {
  id: string;
  from: ChatMessageFrom;
  text: string;
  at: string;
}

export interface LiveChatThread {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerRole: ChatPartnerRole;
  partnerEmail: string;
  partnerPhone: string;
  subject: string;
  unreadCount: number;
  status: "Open" | "Waiting" | "Resolved";
  lastMessageAt: string;
  messages: LiveChatMessage[];
}

function chatMinutesAgo(mins: number) {
  return new Date(Date.now() - mins * 60_000).toISOString();
}

function chatDaysAgo(days: number, hour = 11, minute = 20) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const INITIAL_CHAT_THREADS: LiveChatThread[] = [
  {
    id: "CHAT-801",
    partnerId: "OWN-501",
    partnerName: "Harrison Vance Sr.",
    partnerRole: "Owner",
    partnerEmail: "hvance@vanceholdings.com",
    partnerPhone: "+91 98765 66778",
    subject: "Bel-Air listing verification",
    unreadCount: 2,
    status: "Open",
    lastMessageAt: chatMinutesAgo(12),
    messages: [
      {
        id: "CM-1",
        from: "partner",
        text: "Hi — I uploaded sale deed and tax receipt for Bel-Air. Can staff verify today?",
        at: chatDaysAgo(2, 10, 20),
      },
      {
        id: "CM-2",
        from: "admin",
        text: "Thanks Harrison. Elena is reviewing documents — we will update availability once cleared.",
        at: chatDaysAgo(2, 10, 40),
      },
      {
        id: "CM-3",
        from: "partner",
        text: "Also please keep Featured flag after go-live if possible.",
        at: chatDaysAgo(1, 11, 25),
      },
      {
        id: "CM-4",
        from: "admin",
        text: "Noted on Featured — we will confirm after verification.",
        at: chatDaysAgo(1, 16, 5),
      },
      {
        id: "CM-5",
        from: "partner",
        text: "Any ETA on verification?",
        at: chatMinutesAgo(12),
      },
    ],
  },
  {
    id: "CHAT-802",
    partnerId: "AGT-401",
    partnerName: "Alexander Hayes",
    partnerRole: "Agent",
    partnerEmail: "alexander.h@apexluxury.com",
    partnerPhone: "+91 98765 11223",
    subject: "Offline lead + diary sync",
    unreadCount: 1,
    status: "Waiting",
    lastMessageAt: chatMinutesAgo(35),
    messages: [
      {
        id: "CM-5",
        from: "partner",
        text: "I added an offline walk-in for Skyline Penthouse. Can admin mirror inquiry INQ if needed?",
        at: chatMinutesAgo(120),
      },
      {
        id: "CM-6",
        from: "admin",
        text: "Noted — keep using your portal Diary for agent-owned visits. We'll only take over if staff is assigned.",
        at: chatMinutesAgo(95),
      },
      {
        id: "CM-7",
        from: "partner",
        text: "Got it. Also PROP-403 is still Pending Verification — any blocker?",
        at: chatMinutesAgo(35),
      },
    ],
  },
  {
    id: "CHAT-803",
    partnerId: "OWN-502",
    partnerName: "Claire Montgomery",
    partnerRole: "Owner",
    partnerEmail: "claire.m@montgomery.io",
    partnerPhone: "+91 98765 77889",
    subject: "Password / portal access",
    unreadCount: 0,
    status: "Resolved",
    lastMessageAt: chatMinutesAgo(60 * 26),
    messages: [
      {
        id: "CM-8",
        from: "partner",
        text: "I changed my portal password but still get logged out on mobile.",
        at: chatMinutesAgo(60 * 28),
      },
      {
        id: "CM-9",
        from: "admin",
        text: "Please clear site data once and sign in again. If it persists, raise a Technical ticket with device model.",
        at: chatMinutesAgo(60 * 27),
      },
      {
        id: "CM-10",
        from: "partner",
        text: "That fixed it — thank you!",
        at: chatMinutesAgo(60 * 26),
      },
    ],
  },
  {
    id: "CHAT-804",
    partnerId: "AGT-402",
    partnerName: "Sophia Martinez",
    partnerRole: "Agent",
    partnerEmail: "sophia.m@goldenkey.com",
    partnerPhone: "+91 98765 22334",
    subject: "New listing photos",
    unreadCount: 0,
    status: "Open",
    lastMessageAt: chatMinutesAgo(180),
    messages: [
      {
        id: "CM-11",
        from: "admin",
        text: "Welcome to Growra partner support. How can we help with your listings today?",
        at: chatMinutesAgo(200),
      },
      {
        id: "CM-12",
        from: "partner",
        text: "Uploading fresh photos for Golf Course Road floor tomorrow morning.",
        at: chatMinutesAgo(180),
      },
    ],
  },
];

/** Support tickets from Owner / Agent portal */
export type TicketCategory = "Listing" | "Verification" | "Payment" | "Technical" | "Other";
export type TicketPriority = "Low" | "Medium" | "High";
export type TicketStatus = "Open" | "In Progress" | "Resolved" | "Closed";
export type TicketSubmitterRole = "Owner" | "Agent";

export interface TicketReply {
  id: string;
  author: string;
  authorType: "Partner" | "Admin" | "Staff";
  text: string;
  at: string;
}

export interface TicketLog {
  id: string;
  at: string;
  author: string;
  action: string;
  detail: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  message: string;
  createdAt: string;
  updatedAt: string;
  submitterId: string;
  submitterName: string;
  submitterRole: TicketSubmitterRole;
  submitterEmail: string;
  submitterPhone: string;
  propertyId?: string;
  propertyTitle?: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
  assignedAt?: string;
  replies: TicketReply[];
  logs: TicketLog[];
  internalNotes: { id: string; author: string; text: string; at: string }[];
}

/** In-app notifications for admin / staff */
export interface AdminNotification {
  id: string;
  title: string;
  body: string;
  type: "ticket" | "inquiry" | "property" | "chat" | "kyc" | "system";
  createdAt: string;
  read: boolean;
  href?: string;
  staffId?: string;
}

export interface NotificationChannelPrefs {
  emailEnabled: boolean;
  emailAddress: string;
  smsEnabled: boolean;
  mobileNumber: string;
  events: {
    pendingVerification: boolean;
    newInquiries: boolean;
    staffAssignments: boolean;
    ticketUpdates: boolean;
    chatMessages: boolean;
    kycUpdates: boolean;
    dailyDigest: boolean;
  };
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationChannelPrefs = {
  emailEnabled: true,
  emailAddress: "admin@growra.com",
  smsEnabled: true,
  mobileNumber: "+91 98765 00001",
  events: {
    pendingVerification: true,
    newInquiries: true,
    staffAssignments: true,
    ticketUpdates: true,
    chatMessages: true,
    kycUpdates: true,
    dailyDigest: false,
  },
};

function notifMinsAgo(mins: number) {
  return new Date(Date.now() - mins * 60_000).toISOString();
}

export const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: "NT-1",
    title: "New ticket — Bel-Air verification",
    body: "Harrison Vance Sr. raised a High priority Verification ticket.",
    type: "ticket",
    createdAt: notifMinsAgo(18),
    read: false,
    href: "/tickets",
  },
  {
    id: "NT-2",
    title: "KYC pending — Liam O'Connor",
    body: "Aadhaar document awaiting review on owner profile.",
    type: "kyc",
    createdAt: notifMinsAgo(45),
    read: false,
    href: "/owners-agents/owner/OWN-503",
  },
  {
    id: "NT-3",
    title: "Live chat unread",
    body: "Alexander Hayes asked about Pending Verification listing.",
    type: "chat",
    createdAt: notifMinsAgo(35),
    read: false,
    href: "/live-chat",
  },
  {
    id: "NT-4",
    title: "Inquiry assigned to you",
    body: "New lead Beatriz Santos — Skyline Imperial Penthouse.",
    type: "inquiry",
    createdAt: notifMinsAgo(120),
    read: true,
    href: "/inquiries",
    staffId: "ST-103",
  },
  {
    id: "NT-5",
    title: "Property Reserved",
    body: "Kamla Nagar Residential Plot marked Reserved.",
    type: "property",
    createdAt: notifMinsAgo(240),
    read: true,
    href: "/properties",
  },
];


function ticketDaysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: "TK-601",
    subject: "Documents uploaded — please verify Bel-Air",
    category: "Verification",
    priority: "High",
    status: "Open",
    message:
      "Sale deed and latest tax receipt uploaded in portal. Need verification so listing can go Live.",
    createdAt: ticketDaysAgo(1),
    updatedAt: ticketDaysAgo(0),
    submitterId: "OWN-501",
    submitterName: "Harrison Vance Sr.",
    submitterRole: "Owner",
    submitterEmail: "hvance@vanceholdings.com",
    submitterPhone: "+91 98765 66778",
    propertyId: "PROP-1003",
    propertyTitle: "Bel-Air Modern Architectural Haven",
    replies: [
      {
        id: "TR-1",
        author: "Harrison Vance Sr.",
        authorType: "Partner",
        text: "Sale deed and latest tax receipt uploaded in portal. Need verification so listing can go Live.",
        at: ticketDaysAgo(1),
      },
    ],
    logs: [
      {
        id: "TL-1",
        at: ticketDaysAgo(1),
        author: "System",
        action: "Created",
        detail: "Ticket opened by Owner via portal.",
      },
    ],
    internalNotes: [],
  },
  {
    id: "TK-602",
    subject: "Pending Verification stuck on Golf Course Road floor",
    category: "Listing",
    priority: "Medium",
    status: "In Progress",
    message:
      "Listing submitted 2 days ago still Pending Verification. Client is waiting to publish.",
    createdAt: ticketDaysAgo(2),
    updatedAt: ticketDaysAgo(1),
    submitterId: "AGT-401",
    submitterName: "Alexander Hayes",
    submitterRole: "Agent",
    submitterEmail: "alexander.h@apexluxury.com",
    submitterPhone: "+91 98765 11223",
    propertyTitle: "Golf Course Road Builder Floor",
    assignedStaffId: "ST-101",
    assignedStaffName: "Sarah Jenkins",
    assignedAt: ticketDaysAgo(1),
    replies: [
      {
        id: "TR-2",
        author: "Alexander Hayes",
        authorType: "Partner",
        text: "Listing submitted 2 days ago still Pending Verification. Client is waiting to publish.",
        at: ticketDaysAgo(2),
      },
      {
        id: "TR-3",
        author: "Sarah Jenkins",
        authorType: "Staff",
        text: "Assigned to me — checking ownership docs. Will update by EOD.",
        at: ticketDaysAgo(1),
      },
    ],
    logs: [
      {
        id: "TL-2",
        at: ticketDaysAgo(2),
        author: "System",
        action: "Created",
        detail: "Ticket opened by Agent via portal.",
      },
      {
        id: "TL-3",
        at: ticketDaysAgo(1),
        author: "Admin",
        action: "Assigned",
        detail: "Assigned to Sarah Jenkins · Status → In Progress",
      },
    ],
    internalNotes: [
      {
        id: "TN-1",
        author: "Sarah Jenkins",
        text: "Title deed scan looks incomplete — request page 2 from agent.",
        at: ticketDaysAgo(1),
      },
    ],
  },
  {
    id: "TK-603",
    subject: "Commission / payout clarification",
    category: "Payment",
    priority: "Medium",
    status: "Open",
    message: "Closed Orbit Studio rental last week. When will agent commission be released?",
    createdAt: ticketDaysAgo(3),
    updatedAt: ticketDaysAgo(3),
    submitterId: "AGT-402",
    submitterName: "Sophia Martinez",
    submitterRole: "Agent",
    submitterEmail: "sophia.m@goldenkey.com",
    submitterPhone: "+91 98765 22334",
    propertyTitle: "Orbit Studio for Rent — Sector 62",
    replies: [
      {
        id: "TR-4",
        author: "Sophia Martinez",
        authorType: "Partner",
        text: "Closed Orbit Studio rental last week. When will agent commission be released?",
        at: ticketDaysAgo(3),
      },
    ],
    logs: [
      {
        id: "TL-4",
        at: ticketDaysAgo(3),
        author: "System",
        action: "Created",
        detail: "Ticket opened by Agent via portal.",
      },
    ],
    internalNotes: [],
  },
  {
    id: "TK-604",
    subject: "Cannot change portal password on mobile",
    category: "Technical",
    priority: "Low",
    status: "Resolved",
    message: "Settings → Change password succeeds but session drops on iOS Safari.",
    createdAt: ticketDaysAgo(5),
    updatedAt: ticketDaysAgo(4),
    submitterId: "OWN-502",
    submitterName: "Claire Montgomery",
    submitterRole: "Owner",
    submitterEmail: "claire.m@montgomery.io",
    submitterPhone: "+91 98765 77889",
    assignedStaffId: "ST-102",
    assignedStaffName: "Marcus Vance",
    assignedAt: ticketDaysAgo(5),
    replies: [
      {
        id: "TR-5",
        author: "Claire Montgomery",
        authorType: "Partner",
        text: "Settings → Change password succeeds but session drops on iOS Safari.",
        at: ticketDaysAgo(5),
      },
      {
        id: "TR-6",
        author: "Marcus Vance",
        authorType: "Staff",
        text: "Known Safari issue — clear site data then sign in again. Marking resolved.",
        at: ticketDaysAgo(4),
      },
    ],
    logs: [
      {
        id: "TL-5",
        at: ticketDaysAgo(5),
        author: "System",
        action: "Created",
        detail: "Ticket opened by Owner via portal.",
      },
      {
        id: "TL-6",
        at: ticketDaysAgo(5),
        author: "Admin",
        action: "Assigned",
        detail: "Assigned to Marcus Vance",
      },
      {
        id: "TL-7",
        at: ticketDaysAgo(4),
        author: "Marcus Vance",
        action: "Status",
        detail: "Status → Resolved",
      },
    ],
    internalNotes: [
      {
        id: "TN-2",
        author: "Marcus Vance",
        text: "Logged as known iOS Safari cookie issue — FAQ update pending.",
        at: ticketDaysAgo(4),
      },
    ],
  },
  {
    id: "TK-605",
    subject: "Request Featured badge after go-live",
    category: "Other",
    priority: "Low",
    status: "Closed",
    message: "Once Bel-Air is Live, please enable Featured for 14 days.",
    createdAt: ticketDaysAgo(8),
    updatedAt: ticketDaysAgo(6),
    submitterId: "OWN-501",
    submitterName: "Harrison Vance Sr.",
    submitterRole: "Owner",
    submitterEmail: "hvance@vanceholdings.com",
    submitterPhone: "+91 98765 66778",
    propertyId: "PROP-1003",
    propertyTitle: "Bel-Air Modern Architectural Haven",
    assignedStaffId: "ST-103",
    assignedStaffName: "Elena Rostova",
    assignedAt: ticketDaysAgo(7),
    replies: [
      {
        id: "TR-7",
        author: "Harrison Vance Sr.",
        authorType: "Partner",
        text: "Once Bel-Air is Live, please enable Featured for 14 days.",
        at: ticketDaysAgo(8),
      },
      {
        id: "TR-8",
        author: "Elena Rostova",
        authorType: "Staff",
        text: "Featured enabled after Live. Closing ticket.",
        at: ticketDaysAgo(6),
      },
    ],
    logs: [
      {
        id: "TL-8",
        at: ticketDaysAgo(8),
        author: "System",
        action: "Created",
        detail: "Ticket opened by Owner via portal.",
      },
      {
        id: "TL-9",
        at: ticketDaysAgo(7),
        author: "Admin",
        action: "Assigned",
        detail: "Assigned to Elena Rostova",
      },
      {
        id: "TL-10",
        at: ticketDaysAgo(6),
        author: "Elena Rostova",
        action: "Status",
        detail: "Status → Closed",
      },
    ],
    internalNotes: [],
  },
];
