import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type {
  AgentProfile,
  DealerAgency,
  EndUserBuyer,
  InquiryLog,
  PropertyActivityLog,
  PropertyAssignmentLog,
  PropertyAvailability,
  PropertyCategory,
  PropertyInquiry,
  PropertyItem,
  PropertyListingPurpose,
  PropertyOwner,
  SiteVisit,
  SiteVisitStatus,
  StaffMember,
  LiveChatThread,
  SupportTicket,
  TicketStatus,
  PartnerDocument,
  PartnerDocStatus,
  AdminNotification,
  NotificationChannelPrefs,
} from "../data/mockData";
import {
  DEFAULT_NOTIFICATION_PREFS,
  INITIAL_AGENTS,
  INITIAL_DEALERS,
} from "../data/mockData";
import { useAuth } from "./AuthContext";
import { adminPropertiesApi } from "../lib/admin-properties-api";
import { adminCrmApi } from "../lib/admin-crm-api";
import { adminSupportApi } from "../lib/admin-support-api";
import { adminChatApi, adminNotificationsApi } from "../lib/admin-chat-api";

export type {
  StaffMember,
  DealerAgency,
  AgentProfile,
  PropertyOwner,
  EndUserBuyer,
  PropertyItem,
  PropertyInquiry,
  InquiryLog,
  PropertyAvailability,
  PropertyAssignmentLog,
  PropertyActivityLog,
  PropertyCategory,
  PropertyListingPurpose,
  SiteVisit,
  SiteVisitStatus,
  LiveChatThread,
  SupportTicket,
  TicketStatus,
  PartnerDocument,
  AdminNotification,
  NotificationChannelPrefs,
};

function makeId(prefix: string) {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

interface AdminDataContextType {
  staffList: StaffMember[];
  dealersList: DealerAgency[];
  agentsList: AgentProfile[];
  ownersList: PropertyOwner[];
  usersList: EndUserBuyer[];
  propertiesList: PropertyItem[];
  inquiriesList: PropertyInquiry[];
  visitsList: SiteVisit[];
  chatThreads: LiveChatThread[];
  ticketsList: SupportTicket[];
  notifications: AdminNotification[];
  notificationPrefs: NotificationChannelPrefs;

  getPropertyById: (id: string) => PropertyItem | undefined;
  getStaffById: (id: string) => StaffMember | undefined;
  getUserById: (id: string) => EndUserBuyer | undefined;
  getOwnerById: (id: string) => PropertyOwner | undefined;
  getAgentById: (id: string) => AgentProfile | undefined;
  getVisitById: (id: string) => SiteVisit | undefined;
  getUserSavedProperties: (userId: string) => PropertyItem[];
  getUserInquiries: (userId: string) => PropertyInquiry[];
  getPropertiesBySubmitter: (submitterId: string) => PropertyItem[];
  getInquiriesForProperties: (propertyIds: string[]) => PropertyInquiry[];
  getVisitsForStaff: (staffId: string) => SiteVisit[];
  getUpcomingVisitReminders: () => SiteVisit[];
  getStaffPropertyAssignments: (staffId: string) => {
    property: PropertyItem;
    log: PropertyAssignmentLog;
  }[];

  addProperty: (
    property: Omit<
      PropertyItem,
      "id" | "createdAt" | "verificationNotes" | "assignmentHistory" | "activityLogs" | "approvalStatus"
    >,
    notes?: string,
  ) => void;
  refreshProperties: () => Promise<void>;
  upsertProperty: (item: PropertyItem) => void;
  approveProperty: (propertyId: string, note?: string) => void;
  rejectProperty: (propertyId: string, note: string) => void;
  assignPropertyToStaff: (propertyId: string, staffId: string, note?: string) => void;
  completePropertyAssignment: (propertyId: string, note?: string) => void;
  updatePropertyAvailability: (propertyId: string, availability: PropertyAvailability, note?: string) => void;
  togglePropertyFeatured: (propertyId: string) => void;
  addPropertyActivity: (propertyId: string, author: string, action: string, detail: string) => void;

  assignInquiryToStaff: (inquiryId: string, staffId: string) => void;
  updateInquiryStatus: (inquiryId: string, newStatus: PropertyInquiry["status"], logNote?: string) => void;
  addInquiryLog: (inquiryId: string, author: string, noteText: string) => void;

  scheduleVisit: (
    visit: Omit<SiteVisit, "id" | "createdAt" | "status"> & { status?: SiteVisitStatus },
  ) => string;
  updateVisitStatus: (visitId: string, status: SiteVisitStatus, outcomeNote?: string) => void;
  rescheduleVisit: (visitId: string, date: string, time: string, note?: string) => void;

  sendAdminChatReply: (threadId: string, text: string) => void;
  markChatRead: (threadId: string) => void;
  updateChatStatus: (threadId: string, status: LiveChatThread["status"]) => void;
  getUnreadChatCount: () => number;

  assignTicketToStaff: (ticketId: string, staffId: string) => void;
  updateTicketStatus: (ticketId: string, status: TicketStatus, note?: string) => void;
  addTicketReply: (ticketId: string, author: string, text: string, authorType?: "Admin" | "Staff") => void;
  getOpenTicketCount: () => number;
  getTicketsForStaff: (staffId: string) => SupportTicket[];
  addTicketInternalNote: (ticketId: string, author: string, text: string) => void;

  reviewPartnerDocument: (
    partnerType: "owner" | "agent",
    partnerId: string,
    documentId: string,
    status: PartnerDocStatus,
    note?: string,
  ) => void;
  setPartnerAccountStatus: (
    partnerType: "owner" | "agent",
    partnerId: string,
    accountStatus: "Active" | "Blocked",
    reason?: string,
  ) => void;
  addPartnerDocument: (
    partnerType: "owner" | "agent",
    partnerId: string,
    doc: Omit<PartnerDocument, "id" | "uploadedAt" | "status"> & { status?: PartnerDocStatus },
  ) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (staffId?: string) => void;
  getUnreadNotificationCount: (staffId?: string) => number;
  updateNotificationPrefs: (prefs: Partial<NotificationChannelPrefs>) => void;
  pushNotification: (n: Omit<AdminNotification, "id" | "createdAt" | "read">) => void;

  /** Staff-scoped lists */
  getStaffScopedProperties: (staffId: string) => PropertyItem[];
  getStaffScopedInquiries: (staffId: string) => PropertyInquiry[];
  getStaffScopedTickets: (staffId: string) => SupportTicket[];
  getStaffScopedNotifications: (staffId: string) => AdminNotification[];

  addStaff: (
    staff: Omit<StaffMember, "id" | "activePropertiesAssigned" | "activeInquiriesAssigned"> & {
      password: string;
    },
  ) => Promise<void>;
  addDealer: (dealer: Omit<DealerAgency, "id" | "approvedListings">) => void;
  addAgent: (
    agent: Omit<
      AgentProfile,
      | "id"
      | "activeListingsCount"
      | "rating"
      | "registeredDate"
      | "citiesServed"
      | "experienceYears"
      | "totalDealsClosed"
      | "documentsVerified"
      | "city"
    > &
      Partial<
        Pick<
          AgentProfile,
          | "registeredDate"
          | "citiesServed"
          | "experienceYears"
          | "totalDealsClosed"
          | "documentsVerified"
          | "city"
          | "address"
          | "reraId"
          | "bio"
        >
      >,
  ) => void;
  addOwner: (
    owner: Omit<
      PropertyOwner,
      "id" | "propertiesCount" | "registeredDate" | "bankVerified" | "preferredContact"
    > &
      Partial<Pick<PropertyOwner, "registeredDate" | "bankVerified" | "preferredContact" | "address" | "notes">>,
  ) => void;
  addUser: (
    user: Omit<
      EndUserBuyer,
      "id" | "savedWishlistCount" | "totalInquiriesSubmitted" | "registeredDate" | "savedPropertyIds"
    > & { password: string },
  ) => Promise<void>;
}

const AdminDataContext = createContext<AdminDataContextType | undefined>(undefined);

export const AdminDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session } = useAuth();
  const token = session?.token;

  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [dealersList, setDealersList] = useState<DealerAgency[]>(INITIAL_DEALERS);
  const [agentsList, setAgentsList] = useState<AgentProfile[]>(INITIAL_AGENTS);
  const [ownersList, setOwnersList] = useState<PropertyOwner[]>([]);
  const [usersList, setUsersList] = useState<EndUserBuyer[]>([]);
  const [propertiesList, setPropertiesList] = useState<PropertyItem[]>([]);
  const [inquiriesList, setInquiriesList] = useState<PropertyInquiry[]>([]);
  const [visitsList, setVisitsList] = useState<SiteVisit[]>([]);
  const [chatThreads, setChatThreads] = useState<LiveChatThread[]>([]);
  const [ticketsList, setTicketsList] = useState<SupportTicket[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [notificationPrefs, setNotificationPrefs] =
    useState<NotificationChannelPrefs>(DEFAULT_NOTIFICATION_PREFS);

  const upsertProperty = useCallback((item: PropertyItem) => {
    setPropertiesList((prev) => {
      const idx = prev.findIndex((p) => p.id === item.id);
      if (idx === -1) return [item, ...prev];
      const next = [...prev];
      next[idx] = item;
      return next;
    });
  }, []);

  const refreshProperties = useCallback(async () => {
    if (!token) {
      setPropertiesList([]);
      setInquiriesList([]);
      setVisitsList([]);
      setTicketsList([]);
      setChatThreads([]);
      setNotifications([]);
      setOwnersList([]);
      setAgentsList([]);
      setUsersList([]);
      setStaffList([]);
      return;
    }
    try {
      const [
        propsRes,
        staffRes,
        inquiriesRes,
        visitsRes,
        ticketsRes,
        ownersRes,
        agentsRes,
        buyersRes,
        chatRes,
        notifRes,
        prefsRes,
      ] = await Promise.all([
        adminPropertiesApi.list(token),
        adminPropertiesApi.staff(token),
        adminCrmApi.inquiries(token),
        adminCrmApi.visits(token),
        adminSupportApi.tickets(token),
        adminSupportApi.users(token, "OWNER"),
        adminSupportApi.users(token, "BROKER"),
        adminSupportApi.users(token, "BUYER"),
        adminChatApi.threads(token),
        adminNotificationsApi.list(token),
        adminNotificationsApi.prefs(token),
      ]);
      setPropertiesList(propsRes.data);
      setStaffList(staffRes.data ?? []);
      setInquiriesList(inquiriesRes.data);
      setVisitsList(visitsRes.data);
      setTicketsList(ticketsRes.data);
      setOwnersList(ownersRes.data as unknown as PropertyOwner[]);
      setAgentsList(agentsRes.data as unknown as AgentProfile[]);
      setUsersList(buyersRes.data as unknown as EndUserBuyer[]);
      setChatThreads(chatRes.data);
      setNotifications(notifRes.data);
      setNotificationPrefs(prefsRes.data);
    } catch {
      // keep last known list on transient errors
    }
  }, [token]);

  const upsertChatThread = useCallback((item: LiveChatThread) => {
    setChatThreads((prev) => {
      const idx = prev.findIndex((p) => p.id === item.id);
      if (idx === -1) return [item, ...prev];
      const next = [...prev];
      next[idx] = item;
      return next;
    });
  }, []);

  const upsertTicket = useCallback((item: SupportTicket) => {
    setTicketsList((prev) => {
      const idx = prev.findIndex((p) => p.id === item.id);
      if (idx === -1) return [item, ...prev];
      const next = [...prev];
      next[idx] = item;
      return next;
    });
  }, []);

  const upsertInquiry = useCallback((item: PropertyInquiry) => {
    setInquiriesList((prev) => {
      const idx = prev.findIndex((p) => p.id === item.id);
      if (idx === -1) return [item, ...prev];
      const next = [...prev];
      next[idx] = item;
      return next;
    });
  }, []);

  const upsertVisit = useCallback((item: SiteVisit) => {
    setVisitsList((prev) => {
      const idx = prev.findIndex((p) => p.id === item.id);
      if (idx === -1) return [item, ...prev];
      const next = [...prev];
      next[idx] = item;
      return next;
    });
  }, []);

  useEffect(() => {
    void refreshProperties();
  }, [refreshProperties]);

  const getPropertyById = (id: string) => propertiesList.find((p) => p.id === id);
  const getStaffById = (id: string) => staffList.find((s) => s.id === id);
  const getUserById = (id: string) => usersList.find((u) => u.id === id);
  const getOwnerById = (id: string) => ownersList.find((o) => o.id === id);
  const getAgentById = (id: string) => agentsList.find((a) => a.id === id);
  const getVisitById = (id: string) => visitsList.find((v) => v.id === id);

  const getUserSavedProperties = (userId: string) => {
    const user = usersList.find((u) => u.id === userId);
    if (!user) return [];
    return user.savedPropertyIds
      .map((pid) => propertiesList.find((p) => p.id === pid))
      .filter((p): p is PropertyItem => Boolean(p));
  };

  const getUserInquiries = (userId: string) => {
    const user = usersList.find((u) => u.id === userId);
    if (!user) return [];
    return inquiriesList
      .filter(
        (i) =>
          i.userId === userId ||
          i.customerEmail.toLowerCase() === user.email.toLowerCase(),
      )
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  };

  const getPropertiesBySubmitter = (submitterId: string) =>
    propertiesList
      .filter((p) => p.submitterId === submitterId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const getInquiriesForProperties = (propertyIds: string[]) => {
    const set = new Set(propertyIds);
    return inquiriesList
      .filter((i) => set.has(i.propertyId))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  };

  const getVisitsForStaff = (staffId: string) =>
    visitsList
      .filter((v) => v.staffId === staffId)
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  const getUpcomingVisitReminders = () => {
    const today = new Date().toISOString().slice(0, 10);
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrow = tomorrowDate.toISOString().slice(0, 10);
    return visitsList
      .filter(
        (v) =>
          (v.status === "Scheduled" || v.status === "Confirmed") &&
          (v.date === today || v.date === tomorrow),
      )
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  };

  const getStaffPropertyAssignments = (staffId: string) => {
    const rows: { property: PropertyItem; log: PropertyAssignmentLog }[] = [];
    propertiesList.forEach((property) => {
      property.assignmentHistory.forEach((log) => {
        if (log.staffId === staffId) rows.push({ property, log });
      });
    });
    return rows.sort((a, b) => (a.log.assignedAt < b.log.assignedAt ? 1 : -1));
  };

  const addProperty = (
    propertyData: Omit<
      PropertyItem,
      "id" | "createdAt" | "verificationNotes" | "assignmentHistory" | "activityLogs" | "approvalStatus"
    > & {
      description?: string;
      amenities?: string[];
      tags?: string[];
      videoUrl?: string;
      images?: string[];
      address?: string;
      state?: string;
      pincode?: string;
      carpetArea?: number;
      balconies?: number;
      facing?: string;
      floors?: number;
      parking?: number;
      furnished?: string;
      possession?: string;
      constructionStatus?: string;
    },
    notes?: string,
  ) => {
    if (!token) return;
    void adminPropertiesApi
      .create(
        {
          title: propertyData.title,
          description: propertyData.description,
          price: propertyData.price,
          city: propertyData.city,
          location: propertyData.location,
          locality: propertyData.location,
          address: propertyData.address,
          state: propertyData.state,
          pincode: propertyData.pincode,
          category: propertyData.category,
          listingPurpose: propertyData.listingPurpose,
          purpose: propertyData.listingPurpose,
          bedrooms: propertyData.bedrooms,
          bathrooms: propertyData.bathrooms,
          balconies: propertyData.balconies,
          areaSqft: propertyData.areaSqft,
          carpetArea: propertyData.carpetArea,
          facing: propertyData.facing,
          floors: propertyData.floors,
          parking: propertyData.parking,
          furnished: propertyData.furnished,
          possession: propertyData.possession,
          constructionStatus: propertyData.constructionStatus,
          amenities: propertyData.amenities,
          tags: propertyData.tags,
          image: propertyData.image,
          images: propertyData.images,
          videoUrl: propertyData.videoUrl,
          isFeatured: propertyData.isFeatured,
          availability: propertyData.availability || "Live",
          notes,
          lat: propertyData.coordinates?.lat,
          lng: propertyData.coordinates?.lng,
        },
        token,
      )
      .then((res) => upsertProperty(res.data))
      .catch(() => undefined);
  };

  const approveProperty = (propertyId: string, note?: string) => {
    if (!token) return;
    void adminPropertiesApi
      .approve(propertyId, token, note)
      .then((res) => upsertProperty(res.data))
      .catch(() => undefined);
  };

  const rejectProperty = (propertyId: string, note: string) => {
    if (!token) return;
    void adminPropertiesApi
      .reject(propertyId, token, note)
      .then((res) => upsertProperty(res.data))
      .catch(() => undefined);
  };

  const updatePropertyAvailability = (
    propertyId: string,
    availability: PropertyAvailability,
    note?: string,
  ) => {
    if (!token) return;
    void adminPropertiesApi
      .setAvailability(propertyId, availability, token, note)
      .then((res) => upsertProperty(res.data))
      .catch(() => undefined);
  };

  const togglePropertyFeatured = (propertyId: string) => {
    if (!token) return;
    void adminPropertiesApi
      .toggleFeatured(propertyId, token)
      .then((res) => upsertProperty(res.data))
      .catch(() => undefined);
  };

  const addPropertyActivity = (propertyId: string, author: string, action: string, detail: string) => {
    if (!token) return;
    void adminPropertiesApi
      .addActivity(propertyId, token, action, detail, author)
      .then((res) => upsertProperty(res.data))
      .catch(() => undefined);
  };

  const assignPropertyToStaff = (propertyId: string, staffId: string, note?: string) => {
    if (!token) return;
    void adminPropertiesApi
      .assign(propertyId, staffId, token, note)
      .then((res) => {
        upsertProperty(res.data);
        void refreshProperties();
      })
      .catch(() => undefined);
  };

  const completePropertyAssignment = (propertyId: string, note?: string) => {
    if (!token) return;
    void adminPropertiesApi
      .completeAssignment(propertyId, token, note)
      .then((res) => {
        upsertProperty(res.data);
        void refreshProperties();
      })
      .catch(() => undefined);
  };

  const assignInquiryToStaff = (inquiryId: string, staffId: string) => {
    if (!token) return;
    void adminCrmApi
      .assignInquiry(inquiryId, staffId, token)
      .then((res) => {
        upsertInquiry(res.data);
        void refreshProperties();
      })
      .catch(() => undefined);
  };

  const updateInquiryStatus = (
    inquiryId: string,
    newStatus: PropertyInquiry["status"],
    logNote?: string,
  ) => {
    if (!token) return;
    void adminCrmApi
      .updateInquiryStatus(inquiryId, newStatus, token, logNote)
      .then((res) => upsertInquiry(res.data))
      .catch(() => undefined);
  };

  const addInquiryLog = (inquiryId: string, author: string, noteText: string) => {
    if (!token) return;
    void adminCrmApi
      .addInquiryLog(inquiryId, noteText, token, author)
      .then((res) => upsertInquiry(res.data))
      .catch(() => undefined);
  };

  const scheduleVisit = (
    visit: Omit<SiteVisit, "id" | "createdAt" | "status"> & { status?: SiteVisitStatus },
  ) => {
    if (!token) return "";
    void adminCrmApi
      .createVisit(
        {
          title: visit.title,
          type: visit.type,
          status: visit.status || "Scheduled",
          date: visit.date,
          time: visit.time,
          durationMinutes: visit.durationMinutes,
          locationType: visit.locationType,
          locationLabel: visit.locationLabel,
          propertyId: visit.propertyId,
          inquiryId: visit.inquiryId,
          customerName: visit.customerName,
          customerPhone: visit.customerPhone,
          customerEmail: visit.customerEmail,
          staffId: visit.staffId,
          notes: visit.notes,
          reminderHoursBefore: visit.reminderHoursBefore,
        },
        token,
      )
      .then((res) => {
        upsertVisit(res.data);
        if (visit.inquiryId) void refreshProperties();
      })
      .catch(() => undefined);
    return "";
  };

  const updateVisitStatus = (visitId: string, status: SiteVisitStatus, outcomeNote?: string) => {
    if (!token) return;
    void adminCrmApi
      .updateVisitStatus(visitId, status, token, outcomeNote)
      .then((res) => upsertVisit(res.data))
      .catch(() => undefined);
  };

  const rescheduleVisit = (visitId: string, date: string, time: string, note?: string) => {
    if (!token) return;
    void adminCrmApi
      .rescheduleVisit(visitId, date, time, token, note)
      .then((res) => {
        upsertVisit(res.data);
        void refreshProperties();
      })
      .catch(() => undefined);
  };

  const addStaff = async (
    staffData: Omit<StaffMember, "id" | "activePropertiesAssigned" | "activeInquiriesAssigned"> & {
      password: string;
    },
  ) => {
    if (!token) throw new Error("Not signed in");
    const res = await adminSupportApi.createUser(
      {
        name: staffData.name,
        email: staffData.email,
        phone: staffData.phone || undefined,
        role: "STAFF",
        password: staffData.password,
      },
      token,
    );
    const created = res.data as unknown as {
      id: string;
      name?: string;
      email?: string;
      phone?: string;
      accountStatus?: string;
    };
    setStaffList((prev) => [
      {
        id: created.id,
        name: created.name || staffData.name,
        email: created.email || staffData.email,
        phone: created.phone || staffData.phone || "",
        role: staffData.role === "Super Admin" ? "Staff" : staffData.role,
        department:
          staffData.department === "Administration"
            ? "Properties Verification"
            : staffData.department,
        activePropertiesAssigned: 0,
        activeInquiriesAssigned: 0,
        status: created.accountStatus === "Blocked" ? "Inactive" : "Active",
      },
      ...prev.filter((s) => s.id !== created.id),
    ]);
    // Refresh so workload counts / roles match API
    void refreshProperties();
  };

  const addDealer = (dealerData: Omit<DealerAgency, "id" | "approvedListings">) => {
    setDealersList((prev) => [{ ...dealerData, id: makeId("DLR"), approvedListings: 0 }, ...prev]);
  };

  const addAgent = (
    agentData: Omit<
      AgentProfile,
      | "id"
      | "activeListingsCount"
      | "rating"
      | "registeredDate"
      | "citiesServed"
      | "experienceYears"
      | "totalDealsClosed"
      | "documentsVerified"
      | "city"
    > &
      Partial<
        Pick<
          AgentProfile,
          | "registeredDate"
          | "citiesServed"
          | "experienceYears"
          | "totalDealsClosed"
          | "documentsVerified"
          | "city"
          | "address"
          | "reraId"
          | "bio"
        >
      >,
  ) => {
    setAgentsList((prev) => [
      {
        city: "Noida",
        citiesServed: ["Noida"],
        experienceYears: 1,
        totalDealsClosed: 0,
        documentsVerified: false,
        registeredDate: new Date().toISOString().split("T")[0],
        idVerificationStatus: "Pending Doc Verification" as const,
        accountStatus: "Active" as const,
        bankVerified: false,
        documents: [] as PartnerDocument[],
        ...agentData,
        id: makeId("AGT"),
        activeListingsCount: 0,
        rating: 5.0,
      },
      ...prev,
    ]);
  };

  const addOwner = (
    ownerData: Omit<
      PropertyOwner,
      | "id"
      | "propertiesCount"
      | "registeredDate"
      | "bankVerified"
      | "preferredContact"
      | "accountStatus"
      | "documents"
    > &
      Partial<
        Pick<
          PropertyOwner,
          "registeredDate" | "bankVerified" | "preferredContact" | "address" | "notes" | "accountStatus" | "documents"
        >
      >,
  ) => {
    setOwnersList((prev) => [
      {
        registeredDate: new Date().toISOString().split("T")[0],
        bankVerified: false,
        preferredContact: "Phone",
        accountStatus: "Active",
        documents: [],
        ...ownerData,
        id: makeId("OWN"),
        propertiesCount: 0,
      },
      ...prev,
    ]);
  };

  const addUser = async (
    userData: Omit<
      EndUserBuyer,
      "id" | "savedWishlistCount" | "totalInquiriesSubmitted" | "registeredDate" | "savedPropertyIds"
    > & { password: string },
  ) => {
    if (!token) throw new Error("Not signed in");
    const res = await adminSupportApi.createUser(
      {
        name: userData.name,
        email: userData.email,
        phone: userData.phone || undefined,
        role: "BUYER",
        password: userData.password,
      },
      token,
    );
    const created = res.data as unknown as EndUserBuyer;
    setUsersList((prev) => [
      {
        ...created,
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        preferredLocation: userData.preferredLocation || created.preferredLocation || "—",
        budgetRange: userData.budgetRange || created.budgetRange || "—",
        savedPropertyIds: created.savedPropertyIds ?? [],
        savedWishlistCount: created.savedWishlistCount ?? 0,
        totalInquiriesSubmitted: created.totalInquiriesSubmitted ?? 0,
        registeredDate: created.registeredDate,
      },
      ...prev.filter((u) => u.id !== created.id),
    ]);
  };

  const sendAdminChatReply = (threadId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed || !token) return;
    void adminChatApi
      .reply(threadId, trimmed, token)
      .then((res) => upsertChatThread(res.data.thread))
      .catch(() => undefined);
  };

  const markChatRead = (threadId: string) => {
    if (!token) return;
    void adminChatApi
      .markRead(threadId, token)
      .then((res) => upsertChatThread(res.data))
      .catch(() => undefined);
  };

  const updateChatStatus = (threadId: string, status: LiveChatThread["status"]) => {
    if (!token) return;
    void adminChatApi
      .updateStatus(threadId, status, token)
      .then((res) => upsertChatThread(res.data))
      .catch(() => undefined);
  };

  const getUnreadChatCount = () =>
    chatThreads.reduce((sum, t) => sum + (t.unreadCount > 0 ? t.unreadCount : 0), 0);

  const assignTicketToStaff = (ticketId: string, staffId: string) => {
    if (!token) return;
    void adminSupportApi
      .assignTicket(ticketId, staffId, token)
      .then((res) => upsertTicket(res.data))
      .catch(() => undefined);
  };

  const updateTicketStatus = (ticketId: string, status: TicketStatus, note?: string) => {
    if (!token) return;
    void adminSupportApi
      .updateTicketStatus(ticketId, status, token, note)
      .then((res) => upsertTicket(res.data))
      .catch(() => undefined);
  };

  const addTicketReply = (
    ticketId: string,
    author: string,
    text: string,
    _authorType?: "Admin" | "Staff",
  ) => {
    if (!token) return;
    void adminSupportApi
      .replyTicket(ticketId, text, token, author)
      .then((res) => upsertTicket(res.data))
      .catch(() => undefined);
  };

  const addTicketInternalNote = (ticketId: string, author: string, text: string) => {
    if (!token) return;
    void adminSupportApi
      .noteTicket(ticketId, text, token, author)
      .then((res) => upsertTicket(res.data))
      .catch(() => undefined);
  };

  const reviewPartnerDocument = (
    _partnerType: "owner" | "agent",
    _partnerId: string,
    documentId: string,
    status: PartnerDocStatus,
    note?: string,
  ) => {
    if (!token) return;
    void adminSupportApi
      .reviewKyc(documentId, status, token, note)
      .then(() => void refreshProperties())
      .catch(() => undefined);
  };

  const setPartnerAccountStatus = (
    _partnerType: "owner" | "agent",
    partnerId: string,
    accountStatus: "Active" | "Blocked",
    reason?: string,
  ) => {
    if (!token) return;
    void adminSupportApi
      .setUserStatus(partnerId, accountStatus, token, reason)
      .then(() => void refreshProperties())
      .catch(() => undefined);
  };

  const addPartnerDocument = (
    partnerType: "owner" | "agent",
    partnerId: string,
    doc: Omit<PartnerDocument, "id" | "uploadedAt" | "status"> & { status?: PartnerDocStatus },
  ) => {
    const entry: PartnerDocument = {
      ...doc,
      id: makeId("DOC"),
      uploadedAt: new Date().toISOString().slice(0, 10),
      status: doc.status ?? "Pending Review",
    };
    if (partnerType === "owner") {
      setOwnersList((prev) =>
        prev.map((o) =>
          o.id !== partnerId
            ? o
            : {
                ...o,
                documents: [entry, ...o.documents],
                idVerificationStatus: "Pending Doc Verification",
              },
        ),
      );
    } else {
      setAgentsList((prev) =>
        prev.map((a) =>
          a.id !== partnerId
            ? a
            : {
                ...a,
                documents: [entry, ...a.documents],
                idVerificationStatus: "Pending Doc Verification",
                documentsVerified: false,
              },
        ),
      );
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (!token) return;
    void adminNotificationsApi
      .markRead(id, token)
      .then((res) => {
        setNotifications((prev) => prev.map((n) => (n.id === res.data.id ? res.data : n)));
      })
      .catch(() => undefined);
  };

  const markAllNotificationsRead = (_staffId?: string) => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (!token) return;
    void adminNotificationsApi
      .markAllRead(token)
      .then((res) => setNotifications(res.data))
      .catch(() => undefined);
  };

  const getStaffScopedNotifications = (staffId: string) =>
    notifications.filter((n) => !n.staffId || n.staffId === staffId);

  const getUnreadNotificationCount = (staffId?: string) => {
    const list = staffId ? getStaffScopedNotifications(staffId) : notifications;
    return list.filter((n) => !n.read).length;
  };

  const updateNotificationPrefs = (prefs: Partial<NotificationChannelPrefs>) => {
    setNotificationPrefs((prev) => ({
      ...prev,
      ...prefs,
      events: { ...prev.events, ...(prefs.events ?? {}) },
    }));
    if (!token) return;
    void adminNotificationsApi
      .updatePrefs(prefs, token)
      .then((res) => setNotificationPrefs(res.data))
      .catch(() => undefined);
  };

  const getOpenTicketCount = () =>
    ticketsList.filter((t) => t.status === "Open" || t.status === "In Progress").length;

  const getTicketsForStaff = (staffId: string) =>
    ticketsList.filter((t) => t.assignedStaffId === staffId);

  const pushNotification = (n: Omit<AdminNotification, "id" | "createdAt" | "read">) => {
    setNotifications((prev) => [
      {
        ...n,
        id: makeId("N"),
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...prev,
    ]);
  };

  const getStaffScopedProperties = (staffId: string) =>
    propertiesList.filter(
      (p) =>
        p.assignedStaffId === staffId ||
        (!p.assignedStaffId && p.availability === "Pending Verification") ||
        p.assignmentHistory?.some((h) => h.staffId === staffId && h.status === "In Progress"),
    );

  const getStaffScopedInquiries = (staffId: string) =>
    inquiriesList.filter((i) => i.assignedStaffId === staffId);

  const getStaffScopedTickets = (staffId: string) => getTicketsForStaff(staffId);

  return (
    <AdminDataContext.Provider
      value={{
        staffList,
        dealersList,
        agentsList,
        ownersList,
        usersList,
        propertiesList,
        inquiriesList,
        visitsList,
        chatThreads,
        ticketsList,
        notifications,
        notificationPrefs,
        getPropertyById,
        getStaffById,
        getUserById,
        getOwnerById,
        getAgentById,
        getVisitById,
        getUserSavedProperties,
        getUserInquiries,
        getPropertiesBySubmitter,
        getInquiriesForProperties,
        getVisitsForStaff,
        getUpcomingVisitReminders,
        getStaffPropertyAssignments,
        addProperty,
        refreshProperties,
        upsertProperty,
        approveProperty,
        rejectProperty,
        assignPropertyToStaff,
        completePropertyAssignment,
        updatePropertyAvailability,
        togglePropertyFeatured,
        addPropertyActivity,
        assignInquiryToStaff,
        updateInquiryStatus,
        addInquiryLog,
        scheduleVisit,
        updateVisitStatus,
        rescheduleVisit,
        sendAdminChatReply,
        markChatRead,
        updateChatStatus,
        getUnreadChatCount,
        assignTicketToStaff,
        updateTicketStatus,
        addTicketReply,
        getOpenTicketCount,
        getTicketsForStaff,
        addTicketInternalNote,
        reviewPartnerDocument,
        setPartnerAccountStatus,
        addPartnerDocument,
        markNotificationRead,
        markAllNotificationsRead,
        getUnreadNotificationCount,
        updateNotificationPrefs,
        pushNotification,
        getStaffScopedProperties,
        getStaffScopedInquiries,
        getStaffScopedTickets,
        getStaffScopedNotifications,
        addStaff,
        addDealer,
        addAgent,
        addOwner,
        addUser,
      }}
    >
      {children}
    </AdminDataContext.Provider>
  );
};

export const useAdminData = () => {
  const context = useContext(AdminDataContext);
  if (!context) throw new Error("useAdminData must be used within an AdminDataProvider");
  return context;
};
