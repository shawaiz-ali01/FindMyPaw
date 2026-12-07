import { useEffect, useState, type FormEvent } from "react";
import { commercePages, useCommerce } from "./Commerce";
import {
  createPet,
  deletePet as deletePetApi,
  fetchMe,
  fetchPets,
  getStoredToken,
  loginOwner,
  logoutOwner,
  registerOwner,
  setStoredToken,
  updatePet,
  type AuthUser,
} from "./api/petManagement";
import {
  fetchPetQRImageBlob,
  fetchPublicEmergencyProfile,
  generateOrGetPetQR,
  type PetQRMetadata,
  type PublicEmergencyProfile,
} from "./api/qrIdentification";
import {
  createVaccination,
  deleteMedicalProfile,
  deleteVaccination as deleteVaccinationApi,
  fetchMedicalProfile,
  fetchVaccinations,
  saveMedicalProfile,
  updateVaccination,
  type PetMedicalProfile,
  type VaccinationRecord,
} from "./api/petHealthcare";

type IconName =
  | "paw"
  | "home"
  | "pets"
  | "qr"
  | "heart"
  | "pin"
  | "message"
  | "bell"
  | "settings"
  | "help"
  | "chevron"
  | "arrow"
  | "plus"
  | "search"
  | "close"
  | "check"
  | "shield"
  | "calendar"
  | "activity"
  | "clock"
  | "upload"
  | "logout"
  | "sparkles"
  | "menu"
  | "external"
  | "users"
  | "store"
  | "medical"
  | "filter";
function Icon({
  name,
  size = 20,
  ...props
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const paths: Record<IconName, React.ReactNode> = {
    paw: (
      <>
        <ellipse cx="12" cy="16" rx="5.3" ry="4" />
        <ellipse cx="5.5" cy="9" rx="2" ry="2.8" transform="rotate(-25 5.5 9)" />
        <ellipse cx="10" cy="5.6" rx="1.8" ry="2.6" />
        <ellipse cx="15.5" cy="6" rx="1.8" ry="2.6" transform="rotate(15 15.5 6)" />
        <ellipse cx="19.5" cy="10.5" rx="1.8" ry="2.5" transform="rotate(30 19.5 10.5)" />
      </>
    ),
    home: (
      <>
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" />
      </>
    ),
    pets: (
      <>
        <path d="m5 10-2-6 7 3h4l7-3-2 6v6c0 4-14 4-14 0Z" />
        <path d="M8 12v1m8-1v1m-6 3h4m-2 0v2" />
      </>
    ),
    qr: (
      <>
        <path d="M3 3h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm12 0h3v3h3v3h-6zm6-3v3m-9-3v3" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    ),
    pin: (
      <>
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    message: (
      <path d="M21 11.5a9 9 0 0 1-9 8.5 10 10 0 0 1-4-.8L3 21l1.8-5A8.5 8.5 0 1 1 21 11.5Z" />
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),
    settings: (
      <>
        <path d="m10 3-1 3-3 1-3 3 2 3-1 3 3 3 3-1 3 2 3-2 3-1-1-4 2-3-3-3-3-1-1-3Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1-1.5 3m0 3h.01" />
      </>
    ),
    chevron: <path d="m9 5 7 7-7 7" />,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    check: <path d="m5 12 4 4L19 6" />,
    shield: (
      <>
        <path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4m10-4v4M3 11h18m-14 4h3m4 0h3" />
      </>
    ),
    activity: <path d="M2 12h5l3-8 4 16 3-8h5" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6" />
      </>
    ),
    logout: (
      <>
        <path d="M9 3H3v18h6m6-14 5 5-5 5M8 12h12" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5ZM20 2v4m-2-2h4" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    external: (
      <>
        <path d="M14 3h7v7m-1-6L10 14m0-11H3v18h18v-7" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="7" r="4" />
        <path d="M2 21v-3a7 7 0 0 1 14 0v3m0-18a4 4 0 0 1 0 8m3 3a7 7 0 0 1 3 7" />
      </>
    ),
    store: (
      <>
        <path d="m3 9 2-6h14l2 6v3H3Zm2 3v9h14v-9m-9 9v-6h4v6" />
      </>
    ),
    medical: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M9 5V2h6v3m-3 5v7m-3-3h6" />
      </>
    ),
    filter: (
      <>
        <path d="M4 6h16M7 12h10m-7 6h4" />
        <circle cx="8" cy="6" r="2" />
        <circle cx="15" cy="12" r="2" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

type Pet = {
  id: number;
  name: string;
  breed: string;
  age: string;
  gender: string;
  weight: string;
  image: string;
  condition: string;
  allergy: string;
  lost: boolean;
};
type Reminder = {
  id: number;
  title: string;
  pet: string;
  date: string;
  time: string;
  type: string;
};
const dogImage = "/images/golden-retriever.jpg";
const catImage =
  "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=700&auto=format&fit=crop&q=85";
const initialPets: Pet[] = [
  {
    id: 1,
    name: "Buddy",
    breed: "Golden Retriever",
    age: "3 years",
    gender: "Male",
    weight: "28",
    image: dogImage,
    condition: "Healthy · No known conditions",
    allergy: "Chicken",
    lost: false,
  },
  {
    id: 2,
    name: "Luna",
    breed: "Domestic Shorthair",
    age: "2 years",
    gender: "Female",
    weight: "4.2",
    image: catImage,
    condition: "Sensitive stomach",
    allergy: "None known",
    lost: false,
  },
];
const initialReminders: Reminder[] = [
  {
    id: 1,
    title: "Annual vaccination",
    pet: "Buddy",
    date: "2026-06-18",
    time: "10:00",
    type: "Vaccination",
  },
  {
    id: 2,
    title: "Flea & tick treatment",
    pet: "Luna",
    date: "2026-06-20",
    time: "09:00",
    type: "Treatment",
  },
  {
    id: 3,
    title: "Wellness checkup",
    pet: "Buddy",
    date: "2026-06-24",
    time: "11:30",
    type: "Appointment",
  },
];
type Modal = {
  type: string;
  pet?: Pet;
  vaccination?: VaccinationRecord;
  title?: string;
  text?: string;
};
const roles = [
  "Pet owner",
  "Finder",
  "Shop / Groomer",
  "Veterinarian",
  "Shelter / Rescue",
  "Admin",
];
const ownerNav: [string, IconName][] = [
  ["Home", "home"],
  ["My Pets", "pets"],
  ["My QR Tag", "qr"],
  ["Shop", "store"],
  ["Profile", "settings"],
];
const directories = [
  {
    name: "Greenwood Veterinary Clinic",
    type: "Veterinary",
    distance: "0.8",
    desc: "Compassionate care, close to home.",
    rating: "4.9",
    color: "mint",
    icon: "medical" as IconName,
  },
  {
    name: "The Happy Paw Grooming",
    type: "Grooming",
    distance: "1.2",
    desc: "A little pampering for your best friend.",
    rating: "4.8",
    color: "peach",
    icon: "store" as IconName,
  },
  {
    name: "Paws & Provisions",
    type: "Pet shop",
    distance: "1.6",
    desc: "Thoughtfully chosen pet essentials.",
    rating: "4.9",
    color: "lavender",
    icon: "store" as IconName,
  },
  {
    name: "Second Chance Animal Rescue",
    type: "Shelter",
    distance: "2.4",
    desc: "Every pet deserves a place to call home.",
    rating: "5.0",
    color: "mint",
    icon: "heart" as IconName,
  },
];

export default function App() {
  const [role, setRole] = useState("Pet owner");
  const [page, setPage] = useState("Home");
  const [pets, setPets] = useState<Pet[]>([]);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [petsLoading, setPetsLoading] = useState(false);
  const [petsError, setPetsError] = useState("");
  const [savingPet, setSavingPet] = useState(false);
  const [petFormError, setPetFormError] = useState("");
  const [publicQrToken, setPublicQrToken] = useState(() => {
    const match = window.location.pathname.match(/^\/pet\/([^/]+)\/?$/);
    return match ? decodeURIComponent(match[1]) : "";
  });
  const [publicProfile, setPublicProfile] = useState<PublicEmergencyProfile | null>(null);
  const [publicLoading, setPublicLoading] = useState(false);
  const [publicError, setPublicError] = useState("");
  const [qrMeta, setQrMeta] = useState<PetQRMetadata | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState("");
  const [selectedHealthPetId, setSelectedHealthPetId] = useState<number | null>(null);
  const [medicalProfile, setMedicalProfile] = useState<PetMedicalProfile | null>(null);
  const [vaccinations, setVaccinations] = useState<VaccinationRecord[]>([]);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState("");
  const [savingHealth, setSavingHealth] = useState(false);
  const [healthFormError, setHealthFormError] = useState("");
  const [reminders, setReminders] = useState(initialReminders);
  const [modal, setModal] = useState<Modal | null>(null);
  const [toast, setToast] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [notifications, setNotifications] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [chat, setChat] = useState([
    {
      from: "them",
      text: "Hi Alex! Buddy was so good at his last visit. His next vaccination is due on June 18.",
    },
  ]);
  const [message, setMessage] = useState("");
  const [scanCount, setScanCount] = useState(12);
  const [activities, setActivities] = useState([
    "Buddy’s QR tag was scanned",
    "Luna’s health record updated",
    "Buddy’s profile is all up to date",
  ]);
  const [records, setRecords] = useState([
    { name: "Rabies vaccination.pdf", pet: "Buddy", date: "Jun 18, 2025", expiry: "Jun 18, 2026" },
  ]);
  const [services, setServices] = useState([
    { name: "Full grooming", price: "45", stock: "8" },
    { name: "Bath & brush", price: "25", stock: "12" },
  ]);
  const [appointments, setAppointments] = useState([
    {
      name: "Buddy · Alex Morgan",
      service: "Annual vaccination",
      date: "Jun 18, 10:00 AM",
      status: "Confirmed",
    },
    {
      name: "Milo · Sarah Chen",
      service: "Wellness checkup",
      date: "Jun 18, 11:30 AM",
      status: "Pending",
    },
  ]);
  const [adoptions, setAdoptions] = useState([
    { name: "Oliver", breed: "Tabby · 1 year", status: "Available" },
    { name: "Daisy", breed: "Labrador mix · 2 years", status: "Available" },
  ]);
  const [verification, setVerification] = useState([
    { name: "Greenwood Veterinary Clinic", type: "Veterinarian", status: "Pending" },
    { name: "Happy Tails Rescue", type: "Shelter", status: "Pending" },
    { name: "The Happy Paw Grooming", type: "Groomer", status: "Verified" },
  ]);
  const [lostReports, setLostReports] = useState([
    {
      name: "Milo",
      detail: "Orange tabby · Last seen near Riverside Park",
      type: "Lost",
      image: catImage,
    },
    {
      name: "Charlie",
      detail: "Golden retriever · Found near Oak Street",
      type: "Found",
      image: dogImage,
    },
  ]);
  const [aiAnswer, setAiAnswer] = useState("");
  const [lastSeen, setLastSeen] = useState("Riverside Park, San Francisco");
  const [alertRadius, setAlertRadius] = useState("3");
  const notify = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(""), 4500);
  };
  const loadOwnerPets = async () => {
    setPetsLoading(true);
    setPetsError("");
    try {
      const data = await fetchPets();
      setPets(data);
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 401) {
        setStoredToken("");
        setCurrentUser(null);
        setPets([]);
      } else {
        setPetsError(err instanceof Error ? err.message : "Failed to load pets.");
      }
    } finally {
      setPetsLoading(false);
    }
  };
  useEffect(() => {
    if (!getStoredToken()) {
      setAuthLoading(false);
      return;
    }
    let active = true;
    (async () => {
      try {
        const user = await fetchMe();
        if (!active) return;
        setCurrentUser(user);
        await loadOwnerPets();
      } catch {
        if (!active) return;
        setStoredToken("");
        setCurrentUser(null);
        setPets([]);
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  const handleLogout = async () => {
    await logoutOwner();
    setCurrentUser(null);
    setPets([]);
    setSelectedHealthPetId(null);
    setMedicalProfile(null);
    setVaccinations([]);
    setModal(null);
    notify("Signed out.");
  };
  const loadPetHealthcare = async (petId: number) => {
    setHealthLoading(true);
    setHealthError("");
    try {
      const [med, vacs] = await Promise.all([
        fetchMedicalProfile(petId),
        fetchVaccinations(petId),
      ]);
      setMedicalProfile(med);
      setVaccinations(vacs);
    } catch (err) {
      setHealthError(err instanceof Error ? err.message : "Could not load healthcare records.");
    } finally {
      setHealthLoading(false);
    }
  };
  useEffect(() => {
    if (!currentUser || !pets.length) {
      setSelectedHealthPetId(null);
      setMedicalProfile(null);
      setVaccinations([]);
      return;
    }
    const activeId =
      selectedHealthPetId && pets.some((p) => p.id === selectedHealthPetId)
        ? selectedHealthPetId
        : pets[0].id;
    if (activeId !== selectedHealthPetId) {
      setSelectedHealthPetId(activeId);
      return;
    }
    loadPetHealthcare(activeId);
  }, [currentUser, pets, selectedHealthPetId]);
  useEffect(() => {
    if (!publicQrToken) return;
    let active = true;
    setPublicLoading(true);
    setPublicError("");
    setPublicProfile(null);
    fetchPublicEmergencyProfile(publicQrToken)
      .then((data) => {
        if (active) setPublicProfile(data);
      })
      .catch((err) => {
        if (active) {
          setPublicError(err instanceof Error ? err.message : "QR code not found.");
        }
      })
      .finally(() => {
        if (active) setPublicLoading(false);
      });
    return () => {
      active = false;
    };
  }, [publicQrToken]);
  const openPetQrModal = async (pet: Pet) => {
    if (!currentUser) {
      setAuthMode("login");
      setAuthError("");
      setModal({ type: "auth" });
      return;
    }
    setModal({ type: "qr", pet });
    setQrLoading(true);
    setQrError("");
    setQrMeta(null);
    if (qrImageUrl) {
      URL.revokeObjectURL(qrImageUrl);
      setQrImageUrl("");
    }
    try {
      const [meta, blob] = await Promise.all([
        generateOrGetPetQR(pet.id),
        fetchPetQRImageBlob(pet.id),
      ]);
      setQrMeta(meta);
      setQrImageUrl(URL.createObjectURL(blob));
    } catch (err) {
      setQrError(err instanceof Error ? err.message : "Could not load QR tag.");
    } finally {
      setQrLoading(false);
    }
  };
  const navigate = (p: string) => {
    setPage(p);
    setQuery("");
    setFilter("All");
    setMobileMenu(false);
  };
  const commerce = useCommerce({
    role,
    pets,
    navigate,
    notify,
    onPreview: (id) => {
      const pet = pets.find((p) => p.id === id);
      if (pet) setModal({ type: "emergency", pet });
    },
  });
  const changeRole = (value: string) => {
    setRole(value);
    navigate(value === "Pet owner" ? "Home" : value === "Finder" ? "Lost & found" : "Overview");
  };
  const nav: [string, IconName][] =
    role === "Pet owner"
      ? ownerNav
      : role === "Finder"
        ? [
            ["Lost & found", "pin"],
            ["Scan a tag", "qr"],
            ["Messages", "message"],
          ]
        : role === "Admin"
          ? [
              ["Overview", "home"],
              ["Verification", "shield"],
              ["Users", "users"],
            ]
          : role === "Shelter / Rescue"
            ? [
                ["Overview", "home"],
                ["Adoptions", "heart"],
                ["Lost & found", "pin"],
                ["Messages", "message"],
                ["Organization profile", "store"],
              ]
            : [
                ["Overview", "home"],
                [
                  role === "Veterinarian" ? "Appointments" : "Services & products",
                  role === "Veterinarian" ? "calendar" : "store",
                ],
                ...(role === "Veterinarian"
                  ? [["Medical records", "medical"] as [string, IconName]]
                  : []),
                ["Business profile", "store"],
                ["Messages", "message"],
              ];
  const openPet = (pet: Pet) => setModal({ type: "petDetail", pet });
  async function saveForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<
      string,
      string
    >;
    if (!modal) return;
    if (modal.type === "pet") {
      if (!currentUser) {
        setAuthMode("login");
        setAuthError("");
        setModal({ type: "auth" });
        return;
      }
      setSavingPet(true);
      setPetFormError("");
      const payload = {
        name: data.name.trim(),
        breed: data.breed.trim(),
        age: data.age.trim(),
        gender: data.gender,
        weight: data.weight.trim(),
        condition: data.condition.trim() || "No known conditions",
        allergy: data.allergy.trim() || "None known",
        lost: modal.pet?.lost || false,
        image: data.photo || modal.pet?.image || dogImage,
      };
      try {
        if (modal.pet) {
          const updated = await updatePet(modal.pet.id, payload);
          setPets((old) => old.map((p) => (p.id === modal.pet!.id ? updated : p)));
          notify("Pet profile updated.");
        } else {
          const created = await createPet(payload);
          setPets((old) => [created, ...old]);
          notify(`${created.name} is now part of your family.`);
        }
        setModal(null);
      } catch (err) {
        setPetFormError(err instanceof Error ? err.message : "Could not save pet profile.");
      } finally {
        setSavingPet(false);
      }
      return;
    } else if (modal.type === "reminder") {
      setReminders((old) => [
        ...old,
        {
          id: Date.now(),
          title: data.title,
          pet: data.pet,
          date: data.date,
          time: data.time,
          type: data.type,
        },
      ]);
      notify("Reminder added. Demo notifications are enabled.");
    } else if (modal.type === "appointment") {
      setAppointments((old) => [
        ...old,
        {
          name: `${data.pet} · Alex Morgan`,
          service: data.service,
          date: `${data.date}, ${data.time}`,
          status: "Pending",
        },
      ]);
      notify("Appointment requested in demo. No clinic has been contacted.");
    } else if (modal.type === "report") {
      setLostReports((old) => [
        ...old,
        {
          name: data.name,
          detail: `${data.description} · ${data.location}`,
          type: data.type,
          image: data.photo || dogImage,
        },
      ]);
      notify("Report published to this demo’s community board.");
    } else if (modal.type === "service") {
      setServices((old) => [...old, { name: data.name, price: data.price, stock: data.stock }]);
      notify("Service or product added.");
    } else if (modal.type === "adoption") {
      setAdoptions((old) => [
        ...old,
        { name: data.name, breed: data.description, status: "Available" },
      ]);
      notify("Adoption listing published.");
    } else if (modal.type === "family") {
      notify(`Demo invitation prepared for ${data.email}. No email was sent.`);
    } else if (modal.type === "note") {
      setRecords((old) => [
        ...old,
        {
          name: `Medical note: ${data.title}`,
          pet: data.pet,
          date: "Jun 12, 2026",
          expiry: "Not applicable",
        },
      ]);
      notify("Authorized demo medical note saved.");
    } else {
      notify("Your changes have been saved for this demo.");
    }
    setModal(null);
  }
  const petCards = (all = false) => {
    if (authLoading || petsLoading) {
      return (
        <section className="panel">
          <p className="muted">Loading your pets...</p>
        </section>
      );
    }
    if (!currentUser) {
      return (
        <Empty
          title="Sign in to manage your pets"
          text="Your pet profiles are private to your account. Sign in or create an account to add and view your pets."
          action="Sign in / Register"
          onClick={() => {
            setAuthMode("login");
            setAuthError("");
            setModal({ type: "auth" });
          }}
        />
      );
    }
    if (petsError) {
      return (
        <Empty
          title="Could not load pets"
          text={petsError}
          action="Try again"
          onClick={loadOwnerPets}
        />
      );
    }
    return (
      <div className="pet-grid">
      {pets
        .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
        .slice(0, all ? undefined : 2)
        .map((p) => (
          <article className="pet-card" key={p.id}>
            <div className="pet-photo">
              <img src={p.image} alt={p.name} />
              <span className={`photo-badge ${p.lost ? "lost-badge" : ""}`}>
                <span />
                {p.lost ? "Lost mode active" : "Safe & protected"}
              </span>
              <button
                className="photo-menu"
                aria-label={`Edit ${p.name}`}
                onClick={() => setModal({ type: "pet", pet: p })}
              >
                ···
              </button>
            </div>
            <div className="pet-body">
              <div className="pet-title">
                <h3>
                  {p.name} <span className="gender">{p.gender === "Male" ? "♂" : "♀"}</span>
                </h3>
                <button
                  className="qr-mini"
                  aria-label={`${p.name}'s QR tag`}
                  onClick={() => openPetQrModal(p)}
                >
                  <Icon name="qr" size={19} />
                </button>
              </div>
              <p>{p.breed}</p>
              <div className="pet-meta">
                <span>{p.age}</span>
                <i />
                <span>{p.gender}</span>
                <i />
                <span>{p.weight} kg</span>
              </div>
              <div className="pet-footer">
                <span>
                  <Icon name="shield" size={14} /> Profile complete
                </span>
                <button onClick={() => openPet(p)}>
                  View profile <Icon name="arrow" size={15} />
                </button>
              </div>
            </div>
          </article>
        ))}
      {!pets.length && (
        <Empty
          title="Your family starts here"
          text="Add your first pet to create their safety profile."
          action="Add a pet"
          onClick={() => setModal({ type: "pet" })}
        />
      )}
    </div>
    );
  };
  const reminderList = (
    <div className="reminder-list">
      {reminders.length ? (
        reminders.map((r, i) => (
          <div className="reminder-item" key={r.id}>
            <span
              className={`square-icon ${i % 3 === 0 ? "peach" : i % 3 === 1 ? "lavender" : "mint"}`}
            >
              <Icon
                name={
                  r.type === "Vaccination"
                    ? "medical"
                    : r.type === "Treatment"
                      ? "shield"
                      : "calendar"
                }
                size={19}
              />
            </span>
            <div>
              <strong>{r.title}</strong>
              <p>
                {r.pet} <span>·</span>{" "}
                {new Date(r.date + "T12:00").toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
            <button
              title="Mark complete"
              className="complete-btn"
              onClick={() => {
                setReminders((old) => old.filter((x) => x.id !== r.id));
                notify("All done! Reminder completed.");
              }}
            >
              <Icon name="check" size={14} />
            </button>
          </div>
        ))
      ) : (
        <Empty title="All caught up" text="Your pets’ care is right on track." />
      )}
    </div>
  );
  const sectionHead = (title: string, sub: string, action?: string, onClick?: () => void) => (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {action && (
        <button className="button primary" onClick={onClick}>
          <Icon name="plus" size={18} />
          {action}
        </button>
      )}
    </div>
  );
  const toolbar = (placeholder: string, opts?: string[]) => (
    <div className="toolbar">
      <label className="search-field">
        <Icon name="search" size={18} />
        <input
          aria-label={placeholder}
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {opts && (
        <div className="tabs">
          {opts.map((o) => (
            <button key={o} className={filter === o ? "active" : ""} onClick={() => setFilter(o)}>
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
  function renderOwnerOverview() {
    const featuredPet = pets[0];
    return (
      <>
        <section className="simple-welcome">
          <div className="simple-welcome-copy">
            <span className="welcome-kicker">GOOD MORNING, ALEX</span>
            <h1>Buddy is safe, happy, and ready for today.</h1>
            <p>Everything you need to keep your best friend protected is right here.</p>
            <div className="welcome-actions">
              <button className="button primary" onClick={() => navigate("My QR Tag")}>
                <Icon name="qr" size={20} /> View QR tag
              </button>
              <button className="button outline" onClick={() => navigate("Shop")}>
                Shop collars <Icon name="arrow" size={18} />
              </button>
            </div>
          </div>
          <div className="simple-welcome-photo">
            <img
              src="/images/pet-safety-hero.png"
              alt="Happy golden retriever wearing a teal safety collar"
            />
            <div className="home-safe-badge">
              <span><Icon name="shield" size={20} /></span>
              <div><strong>Buddy is protected</strong><small>QR tag active</small></div>
            </div>
          </div>
          <Icon name="paw" size={90} className="welcome-paw" />
        </section>
        <section className="home-section">
          <div className="section-heading">
            <div>
              <span className="welcome-kicker">QUICK ACTIONS</span>
              <h2>What would you like to do?</h2>
            </div>
          </div>
          <div className="quick-action-grid">
            {[
              ["My pet profiles", "View and update their details", "pets", "My Pets", "mint"],
              ["My QR tag", "Check or activate a collar", "qr", "My QR Tag", "peach"],
              ["Shop collars", "Every collar includes a unique tag", "store", "Shop", "blue"],
              ["Safety plans", "Compare Basic and Premium", "shield", "Plans & membership", "lavender"],
            ].map(([title, text, icon, destination, color]) => (
              <button className="quick-action-card" key={title} onClick={() => navigate(destination)}>
                <span className={`square-icon ${color}`}><Icon name={icon as IconName} size={24} /></span>
                <span><strong>{title}</strong><small>{text}</small></span>
                <Icon name="chevron" size={18} />
              </button>
            ))}
          </div>
        </section>
        <div className="home-bottom-grid">
          <section className="panel home-pet-card">
            <div className="section-heading">
              <div><span className="welcome-kicker">MY PET</span><h2>Protected with FindMyPaw</h2></div>
              <button className="text-button" onClick={() => navigate("My Pets")}>View all</button>
            </div>
            {featuredPet && (
              <button className="home-pet-row" onClick={() => openPet(featuredPet)}>
                <img src={featuredPet.image} alt={featuredPet.name} />
                <span><strong>{featuredPet.name}</strong><small>{featuredPet.breed}</small></span>
                <span className="status"><span /> Safe & connected</span>
                <Icon name="chevron" size={18} />
              </button>
            )}
          </section>
          <section className="panel home-help-card">
            <span className="square-icon mint"><Icon name="qr" size={24} /></span>
            <div><h2>Found a pet?</h2><p>Scan their tag to help them get home. No account needed.</p></div>
            <button className="button outline" onClick={() => setModal({ type: "scan" })}>Try a demo scan</button>
          </section>
        </div>
      </>
    );
  }
  function renderPage() {
    if (commercePages.includes(page)) return commerce.render(page);
    if (page === "Home" && role === "Pet owner") return renderOwnerOverview();
    if (page === "My Pets")
      return (
        <>
          {sectionHead(
            "Meet your little family",
            "Their own little profiles. A world of protection.",
            "Add a pet",
            () => setModal({ type: "pet" }),
          )}
          {toolbar("Search your pets…")}
          {petCards(true)}
          <div className="info-strip">
            <Icon name="shield" />
            <p>
              Each pet gets a unique QR tag connected to their emergency profile. Your contact
              details stay private.
            </p>
          </div>
        </>
      );
    if (page === "My QR Tag")
      return (
        <>
          {sectionHead(
            "Small tag. Big peace of mind.",
            "A safe connection home, wherever their paws take them.",
          )}
          <div className="community-banner">
            <span className="square-icon mint">
              <Icon name="qr" size={26} />
            </span>
            <div>
              <h3>A new collar? Make it theirs.</h3>
              <p>Activate a physical collar’s unique tag and link it to an existing pet profile.</p>
            </div>
            <button className="button primary" onClick={() => navigate("Activate a collar")}>
              Activate a collar <Icon name="arrow" size={16} />
            </button>
          </div>
          {commerce.linkedTagPanel()}
          <div className="tag-grid">
            {!currentUser ? (
              <Empty
                title="Sign in to view QR tags"
                text="Sign in or create an account to generate and download unique QR tags for your pets."
                action="Sign in / Register"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError("");
                  setModal({ type: "auth" });
                }}
              />
            ) : !pets.length ? (
              <Empty
                title="No pets registered yet"
                text="Add a pet in My Pets first to generate their unique QR safety tag."
                action="Go to My Pets"
                onClick={() => navigate("My Pets")}
              />
            ) : (
              pets.map((p) => (
                <section className="panel tag-card" key={p.id}>
                  <img className="round-pet" src={p.image || dogImage} alt={p.name} />
                  <h2>{p.name}’s safety tag</h2>
                  <span className="status">
                    <span /> Active & connected
                  </span>
                  <QR value={p.id} />
                  <p>FMP-{String(p.id).padStart(5, "0")} · Unique safety tag</p>
                  <button className="button primary" onClick={() => openPetQrModal(p)}>
                    View & download tag <Icon name="arrow" size={16} />
                  </button>
                  <button
                    className="text-button"
                    onClick={() => {
                      setScanCount((n) => n + 1);
                      setModal({ type: "emergency", pet: p });
                    }}
                  >
                    Preview emergency profile
                  </button>
                </section>
              ))
            )}
          </div>
          <div className="info-strip">
            <Icon name="help" />
            <p>
              Click “View & download tag” to generate and download your pet’s live scannable QR code
              linked to their public emergency profile.
            </p>
          </div>
        </>
      );
    if (page === "Health & care" || page === "Medical records") {
      const selectedPet = pets.find((x) => x.id === selectedHealthPetId) || pets[0] || null;
      return (
        <>
          {sectionHead(
            "Care that keeps them thriving",
            "Manage medical conditions, allergies, emergency instructions, and vaccination history.",
            currentUser && selectedPet ? "Add vaccination" : undefined,
            currentUser && selectedPet
              ? () => {
                  setHealthFormError("");
                  setModal({ type: "vaccination", pet: selectedPet });
                }
              : undefined,
          )}
          {!currentUser ? (
            <Empty
              title="Sign in to manage pet healthcare"
              text="Your pet’s medical information and vaccination records are private to your account."
              action="Sign in / Register"
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
                setModal({ type: "auth" });
              }}
            />
          ) : !selectedPet ? (
            <Empty
              title="No pets registered yet"
              text="Add a pet in My Pets first to manage their medical info and vaccinations."
              action="Go to My Pets"
              onClick={() => navigate("My Pets")}
            />
          ) : (
            <>
              <section className="panel" style={{ marginBottom: "1rem" }}>
                <div className="section-heading">
                  <div>
                    <h2>Selected pet</h2>
                    <p className="muted">Switch pets to view or update their healthcare records.</p>
                  </div>
                  <label className="field" style={{ minWidth: 220, margin: 0 }}>
                    <select
                      value={selectedPet.id}
                      onChange={(e) => setSelectedHealthPetId(Number(e.target.value))}
                    >
                      {pets.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.breed})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </section>

              {healthLoading ? (
                <section className="panel">
                  <p className="muted">Loading healthcare records for {selectedPet.name}...</p>
                </section>
              ) : healthError ? (
                <Empty
                  title="Could not load healthcare records"
                  text={healthError}
                  action="Try again"
                  onClick={() => loadPetHealthcare(selectedPet.id)}
                />
              ) : (
                <>
                  <section className="panel">
                    <div className="section-heading">
                      <div>
                        <h2>Medical & emergency information</h2>
                        <p className="muted">
                          Visible on {selectedPet.name}’s public QR emergency profile for finders.
                        </p>
                      </div>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button
                          className="button primary"
                          onClick={() => {
                            setHealthFormError("");
                            setModal({ type: "medical", pet: selectedPet });
                          }}
                        >
                          {medicalProfile?.id ? "Edit medical info" : "Add medical info"}
                        </button>
                        {medicalProfile?.id && (
                          <button
                            className="button outline"
                            onClick={() =>
                              setModal({
                                type: "deleteMedical",
                                pet: selectedPet,
                                title: `Clear medical info for ${selectedPet.name}?`,
                              })
                            }
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="emergency-details" style={{ marginTop: "1rem" }}>
                      <div>
                        <Icon name="heart" />
                        <span>
                          Medical conditions
                          <strong>
                            {medicalProfile?.medical_conditions || "None recorded"}
                          </strong>
                        </span>
                      </div>
                      <div>
                        <Icon name="shield" />
                        <span>
                          Allergies
                          <strong>{medicalProfile?.allergies || "None recorded"}</strong>
                        </span>
                      </div>
                      <div>
                        <Icon name="paw" />
                        <span>
                          Emergency instructions
                          <strong>
                            {medicalProfile?.emergency_instructions || "None recorded"}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </section>

                  <section className="panel space-top">
                    <div className="section-heading">
                      <div>
                        <h2>Vaccination history</h2>
                        <p className="muted">
                          Track administered vaccines and upcoming due dates for {selectedPet.name}.
                        </p>
                      </div>
                      <button
                        className="button outline"
                        onClick={() => {
                          setHealthFormError("");
                          setModal({ type: "vaccination", pet: selectedPet });
                        }}
                      >
                        <Icon name="plus" size={16} /> Add vaccination
                      </button>
                    </div>
                    {!vaccinations.length ? (
                      <p className="muted" style={{ marginTop: "0.75rem" }}>
                        No vaccination records yet for {selectedPet.name}.
                      </p>
                    ) : (
                      <div className="table-wrap" style={{ marginTop: "0.75rem" }}>
                        <table>
                          <thead>
                            <tr>
                              <th>Vaccine</th>
                              <th>Administered</th>
                              <th>Next due</th>
                              <th>Veterinarian / Clinic</th>
                              <th>Notes</th>
                              <th />
                            </tr>
                          </thead>
                          <tbody>
                            {vaccinations.map((v) => (
                              <tr key={v.id}>
                                <td>
                                  <Icon name="medical" size={16} /> {v.vaccine_name}
                                </td>
                                <td>{v.date_administered}</td>
                                <td>
                                  <span className="pill mint">{v.next_due_date}</span>
                                </td>
                                <td>{v.veterinarian || "—"}</td>
                                <td>{v.notes || "—"}</td>
                                <td style={{ display: "flex", gap: "0.35rem" }}>
                                  <button
                                    className="text-button"
                                    onClick={() => {
                                      setHealthFormError("");
                                      setModal({
                                        type: "vaccination",
                                        pet: selectedPet,
                                        vaccination: v,
                                      });
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    className="icon-button"
                                    title="Delete vaccination"
                                    onClick={() =>
                                      setModal({
                                        type: "deleteVaccination",
                                        pet: selectedPet,
                                        vaccination: v,
                                        title: `Delete ${v.vaccine_name} record?`,
                                      })
                                    }
                                  >
                                    <Icon name="close" size={16} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </>
              )}
            </>
          )}
        </>
      );
    }
    if (page === "Lost & found")
      return (
        <>
          {sectionHead(
            role === "Finder" ? "Let’s help them find home." : "Together, we bring them home.",
            "A caring community. A little hope. A lot of happy reunions.",
            "Report a pet",
            () => setModal({ type: "report" }),
          )}
          <div className="community-banner">
            <div className="square-icon mint">
              <Icon name="qr" size={28} />
            </div>
            <div>
              <h3>Found a pet wearing a FindMyPaw tag?</h3>
              <p>No account needed. Scan their tag to connect with their family.</p>
            </div>
            <button className="button primary" onClick={() => setModal({ type: "scan" })}>
              <Icon name="qr" size={17} /> Scan a tag
            </button>
          </div>
          {toolbar("Search by name, breed or location…", ["All", "Lost", "Found"])}
          <div className="lost-grid">
            {lostReports
              .filter(
                (r) =>
                  (filter === "All" || r.type === filter) &&
                  `${r.name} ${r.detail}`.toLowerCase().includes(query.toLowerCase()),
              )
              .map((r, i) => (
                <article className="panel lost-card" key={i}>
                  <img src={r.image} alt={r.name} />
                  <div>
                    <span className={`pill ${r.type === "Lost" ? "peach" : "mint"}`}>
                      {r.type} pet
                    </span>
                    <h2>{r.name}</h2>
                    <p>{r.detail}</p>
                    <small>
                      <Icon name="pin" size={14} /> Within 3 miles · Today
                    </small>
                    <button
                      className="button outline full"
                      onClick={() =>
                        setModal({ type: "contact", title: `Help ${r.name} get home` })
                      }
                    >
                      Contact securely <Icon name="message" size={16} />
                    </button>
                  </div>
                </article>
              ))}
          </div>
          <div className="info-strip">
            <Icon name="pin" />
            <p>
              Nearby distances and locations are simulated. Never approach an animal that appears
              frightened or aggressive.
            </p>
          </div>
        </>
      );
    if (page === "Scan a tag")
      return (
        <>
          {sectionHead("One scan closer to home", "Quick, secure, and no login needed.")}
          <Empty
            title="Find a familiar face"
            text="This demo simulates your camera. Choose a pet tag to see the finder experience."
            action="Open demo scanner"
            onClick={() => setModal({ type: "scan" })}
          />
        </>
      );
    if (page === "Explore nearby")
      return (
        <>
          {sectionHead(
            "Good care, just around the corner.",
            "Discover the people and places that love your pets as much as you do.",
          )}
          {toolbar("Search clinics, shops, or services…", [
            "All",
            "Veterinary",
            "Grooming",
            "Pet shop",
            "Shelter",
          ])}
          <div className="directory-grid">
            {directories
              .filter(
                (d) =>
                  (filter === "All" || filter === d.type) &&
                  `${d.name} ${d.desc}`.toLowerCase().includes(query.toLowerCase()),
              )
              .map((d) => (
                <section className="panel directory-card" key={d.name}>
                  <div className={`directory-cover ${d.color}`}>
                    <Icon name={d.icon} size={54} />
                    <span className="pill white">{d.type}</span>
                  </div>
                  <div className="directory-body">
                    <span className="rating">
                      ★ {d.rating} <span>· {d.distance} miles away</span>
                    </span>
                    <h2>{d.name}</h2>
                    <p>{d.desc}</p>
                    <span className="open-status">Open today · 9 AM – 6 PM</span>
                    <button
                      className="button outline full"
                      onClick={() =>
                        setModal({
                          type:
                            d.type === "Veterinary" || d.type === "Grooming"
                              ? "appointment"
                              : "businessDetail",
                          title: d.name,
                        })
                      }
                    >
                      {d.type === "Veterinary" || d.type === "Grooming"
                        ? "Book an appointment"
                        : "View details"}
                      <Icon name="arrow" size={16} />
                    </button>
                  </div>
                </section>
              ))}
          </div>
        </>
      );
    if (page === "Messages")
      return (
        <>
          {sectionHead(
            "A little hello goes a long way",
            "Private conversations. Real peace of mind.",
          )}
          <section className="panel messaging">
            <aside>
              <h3>Your conversations</h3>
              <button className="conversation active">
                <span className="square-icon mint">
                  <Icon name="medical" />
                </span>
                <div>
                  <strong>Greenwood Clinic</strong>
                  <small>Buddy’s upcoming visit</small>
                </div>
                <i />
              </button>
              <p className="chat-privacy">
                <Icon name="shield" size={16} /> Your contact details stay private.
              </p>
            </aside>
            <div className="chat-main">
              <div className="chat-heading">
                <span className="square-icon mint">
                  <Icon name="medical" />
                </span>
                <div>
                  <strong>Greenwood Clinic</strong>
                  <p>Demo conversation · No messages are sent</p>
                </div>
              </div>
              <div className="chat-messages">
                <span className="chat-date">Today</span>
                {chat.map((m, i) => (
                  <div key={i} className={`bubble ${m.from === "me" ? "mine" : ""}`}>
                    {m.text}
                    <small>Just now</small>
                  </div>
                ))}
              </div>
              <form
                className="chat-input"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!message.trim()) return;
                  setChat((old) => [...old, { from: "me", text: message }]);
                  setMessage("");
                  notify("Message added to this demo conversation.");
                }}
              >
                <input
                  aria-label="Message"
                  placeholder="Write a kind little message…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <button className="button primary" disabled={!message.trim()}>
                  Send <Icon name="arrow" size={16} />
                </button>
              </form>
            </div>
          </section>
        </>
      );
    if (page === "AI care guide")
      return (
        <>
          {sectionHead(
            "A little guidance, a healthier friend.",
            "Friendly starting points for everyday pet care.",
          )}
          <section className="panel ai-panel">
            <div className="square-icon mint">
              <Icon name="sparkles" size={30} />
            </div>
            <h2>What’s on your mind?</h2>
            <p>Ask about nutrition, routines, or keeping those tails wagging.</p>
            <div className="suggestions">
              {[
                "How much exercise does Buddy need?",
                "What should I feed Luna?",
                "How do I prepare for a vet visit?",
              ].map((x) => (
                <button onClick={() => setMessage(x)} key={x}>
                  {x}
                  <Icon name="plus" size={15} />
                </button>
              ))}
            </div>
            <form
              className="chat-input"
              onSubmit={(e) => {
                e.preventDefault();
                if (message.trim()) {
                  setAiAnswer(
                    message.toLowerCase().includes("feed")
                      ? "For a healthy adult cat, choose a complete, age-appropriate cat food, measure portions using the package guidance, and keep fresh water available. Introduce new food gradually over 7–10 days. Your vet can tailor portions to Luna’s weight and sensitive stomach."
                      : message.toLowerCase().includes("exercise")
                        ? "Adult golden retrievers often enjoy around 60–90 minutes of daily activity, split into comfortable walks, play, and enrichment. Build up gradually, avoid hot pavement, and adjust for age and health. Ask your vet for a routine tailored to Buddy."
                        : "Bring medical records, a list of medications and allergies, and any questions you have. Keep your pet secure in a carrier or on a lead. For sudden breathing problems, collapse, or suspected poisoning, seek emergency veterinary care immediately.",
                  );
                  setMessage("");
                }
              }}
            >
              <input
                required
                placeholder="Ask a pet-care question…"
                aria-label="Pet care question"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button className="button primary">
                <Icon name="sparkles" size={18} /> Ask
              </button>
            </form>
            {aiAnswer && (
              <div className="ai-answer">
                <span className="eyebrow">SIMULATED CARE GUIDANCE</span>
                <p>{aiAnswer}</p>
              </div>
            )}
            <div className="info-strip">
              <Icon name="help" size={18} />
              <p>
                Demo uses prewritten educational responses, not live AI. This is not a diagnosis or
                a substitute for veterinary advice.
              </p>
            </div>
          </section>
        </>
      );
    if (page === "Scan history")
      return (
        <>
          {sectionHead(
            "Little check-ins, lasting peace of mind.",
            "Your pet’s tag activity, together in one place.",
          )}
          <div className="scan-layout">
            <section className="panel">
              <h2>Recent activity</h2>
              {activities.map((a, i) => (
                <div className="activity-row" key={i}>
                  <span className="square-icon mint">
                    <Icon name="qr" />
                  </span>
                  <div>
                    <strong>{a}</strong>
                    <p>{i === 0 ? "Riverside Park · Today, 9:41 AM" : "Home · Yesterday"}</p>
                  </div>
                  <span className="pill mint">Demo</span>
                </div>
              ))}
              <button
                className="button outline full"
                onClick={() => {
                  setScanCount((n) => n + 1);
                  setActivities((old) => ["A new demo QR scan was received", ...old]);
                  notify("Simulated scan added. No real location collected.");
                }}
              >
                Simulate a new scan
              </button>
            </section>
            <DemoMap />
          </div>
        </>
      );
    if (page === "Profile" || page === "Settings" || page === "Business profile" || page === "Organization profile")
      return (
        <>
          {sectionHead(
            page === "Profile" || page === "Settings" ? "Your profile" : "Your place in the pet community",
            "A few details to keep everyone connected.",
          )}
          <section className="panel settings-panel">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                notify("Profile saved for this demo session.");
              }}
            >
              {page === "Profile" && (
                <div className="profile-shortcuts">
                  <button type="button" onClick={() => navigate("My orders")}><Icon name="calendar" /> <span><strong>My orders</strong><small>Track collars and deliveries</small></span><Icon name="chevron" /></button>
                  <button type="button" onClick={() => navigate("Plans & membership")}><Icon name="shield" /> <span><strong>Subscription</strong><small>Basic plan · View options</small></span><Icon name="chevron" /></button>
                </div>
              )}
              <h2>{page === "Profile" || page === "Settings" ? "Personal details" : "Business details"}</h2>
              <div className="form-grid">
                <Field
                  label={page === "Profile" || page === "Settings" ? "Full name" : "Organization name"}
                  name="name"
                  defaultValue={
                    page === "Profile" || page === "Settings"
                      ? "Alex Morgan"
                      : role === "Veterinarian"
                        ? "Greenwood Veterinary Clinic"
                        : role === "Shelter / Rescue"
                          ? "Second Chance Rescue"
                          : "The Happy Paw Grooming"
                  }
                  required
                />
                <Field
                  label="Email address"
                  type="email"
                  name="email"
                  defaultValue="hello@example.com"
                  required
                />
                <Field
                  label="Phone number"
                  name="phone"
                  type="tel"
                  defaultValue="+1 (415) 555-0128"
                />
                <Field label="Location" name="location" defaultValue="San Francisco, CA" />
              </div>
              {page !== "Profile" && page !== "Settings" && (
                <>
                  <Field
                    label="Opening hours"
                    name="hours"
                    defaultValue="Monday – Saturday, 9:00 AM – 6:00 PM"
                  />
                  <Field
                    label="About your business"
                    name="description"
                    defaultValue="Compassionate, thoughtful care for the pets we love."
                  />
                </>
              )}
              <button className="button primary">
                Save changes <Icon name="check" size={16} />
              </button>
            </form>
            <hr />
            <h2>Notifications</h2>
            {["Care & vaccination reminders", "QR tag scan alerts", "Local lost pet alerts"].map(
              (x) => (
                <label className="toggle-row" key={x}>
                  <span>{x}</span>
                  <input
                    type="checkbox"
                    defaultChecked
                    onChange={(e) =>
                      notify(`${x} ${e.target.checked ? "enabled" : "disabled"} in demo.`)
                    }
                  />
                </label>
              ),
            )}
            <hr />
            <div className="section-heading">
              <div>
                <h2>Care is a family thing</h2>
                <p className="muted">Share care responsibilities with someone you trust.</p>
              </div>
              <button className="button outline" onClick={() => setModal({ type: "family" })}>
                <Icon name="users" size={17} /> Invite family
              </button>
            </div>
          </section>
        </>
      );
    if (page === "Help & support")
      return (
        <>
          {sectionHead(
            "A helping hand, whenever you need it.",
            "A few answers to help you and your pets feel right at home.",
          )}
          <section className="panel faq">
            {[
              [
                "How do the QR tags work?",
                "Each pet has a unique emergency profile. A finder can scan their tag to see important care details and contact the owner securely. In this demo, scans are simulated.",
              ],
              [
                "What happens when I turn on Lost Mode?",
                "Your pet is marked as lost and a local demo alert is created. No real SMS, email, push, or location services are connected.",
              ],
              [
                "Is my data saved?",
                "This is a frontend demonstration. Changes are shared between roles during this session, but reset when you refresh. No information is sent to a backend.",
              ],
              [
                "Can I get medical advice here?",
                "Our demo care guide offers general, prewritten educational information. Always consult a qualified veterinarian for diagnosis or treatment.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Icon name="plus" size={17} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
            <button
              className="button primary"
              onClick={() => {
                navigate("Messages");
                notify("Opened demo support conversation.");
              }}
            >
              Contact support <Icon name="message" size={16} />
            </button>
          </section>
        </>
      );
    return renderBusiness();
  }
  function renderBusiness() {
    if (page === "Overview")
      return (
        <>
          {sectionHead(
            role === "Admin"
              ? "A trusted community starts here."
              : role === "Shelter / Rescue"
                ? "More second chances. More happy tails."
                : "Good care. Meaningful connections.",
            `Your ${role === "Admin" ? "community" : role === "Shelter / Rescue" ? "rescue" : "business"} at a glance, with all the little details that matter.`,
          )}
          <section className="business-hero">
            <span className="eyebrow">THE FINDMYPAW COMMUNITY</span>
            <h2>
              {role === "Admin"
                ? "Keeping every connection safe."
                : role === "Shelter / Rescue"
                  ? "Every paw deserves a home."
                  : "Your care makes their world better."}
            </h2>
            <p>One connected community. A brighter future for every pet.</p>
            <Icon name={role === "Admin" ? "shield" : "paw"} size={130} />
          </section>
          <div className="stats-grid">
            {(role === "Admin"
              ? [
                  ["Community members", "128", "users"],
                  [
                    "Awaiting verification",
                    String(verification.filter((v) => v.status === "Pending").length),
                    "shield",
                  ],
                  ["Verified partners", "24", "medical"],
                  ["Happy reunions", "36", "heart"],
                ]
              : role === "Shelter / Rescue"
                ? [
                    [
                      "Available for adoption",
                      String(adoptions.filter((a) => a.status === "Available").length),
                      "pets",
                    ],
                    ["Local alerts", String(lostReports.length), "pin"],
                    ["Adoption requests", "03", "heart"],
                    ["Families connected", "18", "users"],
                  ]
                : [
                    ["Appointments", String(appointments.length), "calendar"],
                    ["Active services", String(services.length), "store"],
                    ["Happy patients", "42", "pets"],
                    ["Community rating", "4.9", "heart"],
                  ]
            ).map(([label, value, icon]) => (
              <button
                key={label}
                className="stat-card"
                onClick={() =>
                  navigate(
                    role === "Admin"
                      ? "Verification"
                      : role === "Shelter / Rescue"
                        ? "Adoptions"
                        : role === "Veterinarian"
                          ? "Appointments"
                          : "Services & products",
                  )
                }
              >
                <span className="square-icon mint">
                  <Icon name={icon as IconName} />
                </span>
                <span className="stat-label">{label}</span>
                <strong>{value}</strong>
                <span className="stat-detail">Your demo workspace</span>
              </button>
            ))}
          </div>
          <div className="section-heading">
            <h2>
              {role === "Admin"
                ? "Verification queue"
                : role === "Shelter / Rescue"
                  ? "Ready for a new beginning"
                  : "Your upcoming appointments"}
            </h2>
            <button
              className="text-button"
              onClick={() =>
                navigate(
                  role === "Admin"
                    ? "Verification"
                    : role === "Shelter / Rescue"
                      ? "Adoptions"
                      : "Appointments",
                )
              }
            >
              View all <Icon name="arrow" size={16} />
            </button>
          </div>
          {role === "Admin"
            ? verificationTable()
            : role === "Shelter / Rescue"
              ? adoptionCards()
              : appointmentTable()}
        </>
      );
    if (page === "Appointments")
      return (
        <>
          {sectionHead(
            "A little time for better care",
            "Manage visits and make every appointment count.",
            "New appointment",
            () => setModal({ type: "appointment" }),
          )}
          {appointmentTable()}
        </>
      );
    if (page === "Services & products")
      return (
        <>
          {sectionHead(
            "Thoughtful services. Happy pets.",
            "Manage what you offer, down to the little details.",
            "Add service or product",
            () => setModal({ type: "service" }),
          )}
          <section className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Service / Product</th>
                  <th>Price</th>
                  <th>Stock / Slots</th>
                  <th>Availability</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {services.map((s, i) => (
                  <tr key={i}>
                    <td>
                      <span className="square-icon mint">
                        <Icon name="store" size={17} />
                      </span>
                      {s.name}
                    </td>
                    <td>${s.price}</td>
                    <td>{s.stock}</td>
                    <td>
                      <span className="pill mint">Available</span>
                    </td>
                    <td>
                      <button
                        className="text-button danger-text"
                        onClick={() =>
                          setModal({
                            type: "deleteService",
                            text: String(i),
                            title: "Remove this offering?",
                          })
                        }
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!services.length && (
              <Empty title="Room for something great" text="Add your first service or product." />
            )}
          </section>
        </>
      );
    if (page === "Adoptions")
      return (
        <>
          {sectionHead(
            "Their next chapter starts with you.",
            "Publish listings, meet families, and make happy endings happen.",
            "Add listing",
            () => setModal({ type: "adoption" }),
          )}
          {adoptionCards()}
          <section className="panel space-top">
            <h2>Adoption requests</h2>
            <div className="activity-row">
              <span className="avatar">SC</span>
              <div>
                <strong>Sarah Chen · Interested in Oliver</strong>
                <p>“We’d love to give Oliver a forever home.”</p>
              </div>
              <button className="button outline" onClick={() => navigate("Messages")}>
                Reply <Icon name="message" size={16} />
              </button>
            </div>
          </section>
        </>
      );
    if (page === "Verification")
      return (
        <>
          {sectionHead(
            "Building trust, one partner at a time.",
            "Review organization details before welcoming them to the community.",
          )}
          {verificationTable()}
        </>
      );
    if (page === "Users")
      return (
        <>
          {sectionHead(
            "The people behind the paws",
            "Manage access to a kinder, safer pet community.",
          )}
          {toolbar("Search community members…")}
          <section className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {["Alex Morgan", "Sarah Chen", "Dr. Emily Wilson"]
                  .filter((n) => n.toLowerCase().includes(query.toLowerCase()))
                  .map((n, i) => (
                    <tr key={n}>
                      <td>
                        <span className="avatar">{n.slice(0, 1)}</span>
                        {n}
                      </td>
                      <td>{i === 2 ? "Veterinarian" : "Pet owner"}</td>
                      <td>
                        <span className="pill mint">Active</span>
                      </td>
                      <td>
                        <button
                          className="text-button"
                          onClick={() => setModal({ type: "user", title: n })}
                        >
                          Manage <Icon name="chevron" size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        </>
      );
    return (
      <Empty
        title="A fresh start"
        text="Choose a destination from the sidebar."
        action="Go to overview"
        onClick={() => navigate("Overview")}
      />
    );
  }
  function appointmentTable() {
    return (
      <section className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Pet & owner</th>
              <th>Appointment</th>
              <th>Date & time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a, i) => (
              <tr key={i}>
                <td>
                  <span className="square-icon mint">
                    <Icon name="paw" size={17} />
                  </span>
                  {a.name}
                </td>
                <td>{a.service}</td>
                <td>{a.date}</td>
                <td>
                  <span className={`pill ${a.status === "Pending" ? "peach" : "mint"}`}>
                    {a.status}
                  </span>
                </td>
                <td>
                  <button
                    className="text-button"
                    onClick={() => {
                      setAppointments((old) =>
                        old.map((x, j) =>
                          j === i
                            ? { ...x, status: x.status === "Pending" ? "Confirmed" : "Completed" }
                            : x,
                        ),
                      );
                      notify("Appointment status updated.");
                    }}
                  >
                    {a.status === "Pending"
                      ? "Confirm"
                      : a.status === "Completed"
                        ? "Done"
                        : "Complete"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {role === "Veterinarian" && (
          <button
            className="button outline table-action"
            onClick={() => setModal({ type: "note" })}
          >
            <Icon name="medical" size={16} /> Add authorized medical note
          </button>
        )}
      </section>
    );
  }
  function verificationTable() {
    return (
      <section className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Organization</th>
              <th>Type</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {verification.map((v, i) => (
              <tr key={i}>
                <td>
                  <span className="square-icon mint">
                    <Icon name="store" size={17} />
                  </span>
                  {v.name}
                </td>
                <td>{v.type}</td>
                <td>
                  <span
                    className={`pill ${v.status === "Pending" ? "peach" : v.status === "Rejected" ? "lavender" : "mint"}`}
                  >
                    {v.status}
                  </span>
                </td>
                <td>
                  {v.status === "Pending" ? (
                    <button
                      className="text-button"
                      onClick={() => setModal({ type: "verify", title: v.name, text: String(i) })}
                    >
                      Review <Icon name="arrow" size={15} />
                    </button>
                  ) : (
                    <Icon name="check" size={18} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    );
  }
  function adoptionCards() {
    return (
      <div className="pet-grid">
        {adoptions.map((a, i) => (
          <article className="panel adoption-card" key={i}>
            <img src={i % 2 ? dogImage : catImage} alt={a.name} />
            <div>
              <span className="pill mint">{a.status}</span>
              <h2>{a.name}</h2>
              <p>{a.breed}</p>
              <button
                className="button outline full"
                onClick={() => {
                  setAdoptions((old) =>
                    old.map((x, j) =>
                      i === j
                        ? { ...x, status: x.status === "Available" ? "Adopted" : "Available" }
                        : x,
                    ),
                  );
                  notify(
                    a.status === "Available"
                      ? "Another happy ending! Listing marked adopted."
                      : "Listing reopened.",
                  );
                }}
              >
                {a.status === "Available" ? "Mark as adopted" : "Reopen listing"}
                <Icon name="heart" size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>
    );
  }
  function modalContent() {
    if (!modal) return null;
    const p = modal.pet;
    if (modal.type === "petDetail" || modal.type === "emergency")
      return (
        <>
          <div className="profile-cover">
            <img src={p!.image} alt={p!.name} />
            <span className="pill white">
              {modal.type === "emergency" ? "Emergency pet profile" : "A very good friend"}
            </span>
          </div>
          <div className="modal-inner">
            <div className="section-heading">
              <div>
                <h2>Hi, I’m {p!.name}.</h2>
                <p className="muted">
                  {p!.breed} · {p!.age} · {p!.gender}
                </p>
              </div>
              <span className={`pill ${p!.lost ? "peach" : "mint"}`}>
                {p!.lost ? "Looking for home" : "Protected"}
              </span>
            </div>
            <div className="emergency-details">
              <div>
                <Icon name="heart" />
                <span>
                  Health conditions<strong>{p!.condition}</strong>
                </span>
              </div>
              <div>
                <Icon name="shield" />
                <span>
                  Allergies<strong>{p!.allergy}</strong>
                </span>
              </div>
              <div>
                <Icon name="paw" />
                <span>
                  Care instructions
                  <strong>Please approach gently and offer water. Keep on a lead.</strong>
                </span>
              </div>
            </div>
            {modal.type === "emergency" ? (
              <>
                <button
                  className="button primary full"
                  onClick={() =>
                    setModal({ type: "contact", pet: p, title: `Connect with ${p!.name}’s family` })
                  }
                >
                  <Icon name="message" size={17} /> Contact owner securely
                </button>
                <button
                  className="button outline full space-top-sm"
                  onClick={() =>
                    notify("Demo location shared: Riverside Park. No real GPS was accessed.")
                  }
                >
                  <Icon name="pin" size={17} /> Share demo location (optional)
                </button>
                <p className="fine-print">
                  No login required. You choose whether to share your location.
                </p>
              </>
            ) : (
              <>
                <div className="modal-actions">
                  <button
                    className="button outline"
                    onClick={() => setModal({ type: "pet", pet: p })}
                  >
                    Edit profile
                  </button>
                  <button
                    className="button primary"
                    onClick={() => openPetQrModal(p!)}
                  >
                    <Icon name="qr" size={17} /> View QR tag
                  </button>
                </div>
                <button
                  className={`button full space-top-sm ${p!.lost ? "outline" : "lost-button"}`}
                  onClick={() => setModal({ type: "lost", pet: p })}
                >
                  {p!.lost ? "They’re home! Turn off Lost Mode" : "Turn on Lost Mode"}
                </button>
                <button
                  className="button outline full space-top-sm"
                  onClick={() => {
                    setSelectedHealthPetId(p!.id);
                    setModal(null);
                    navigate("Health & care");
                  }}
                >
                  <Icon name="medical" size={17} /> Manage medical & vaccinations
                </button>
                <button
                  className="delete-link"
                  onClick={() =>
                    setModal({ type: "deletePet", pet: p, title: `Remove ${p!.name}’s profile?` })
                  }
                >
                  Remove pet profile
                </button>
              </>
            )}
          </div>
        </>
      );
    if (modal.type === "qr")
      return (
        <div className="modal-inner centered">
          <span className="eyebrow">A LITTLE CONNECTION HOME</span>
          <h2>{p!.name}’s safety tag</h2>
          {qrLoading ? (
            <p className="muted" style={{ padding: "2rem 0" }}>
              Generating unique QR code...
            </p>
          ) : qrError ? (
            <div style={{ padding: "1rem 0" }}>
              <p className="muted" style={{ color: "#b91c1c" }}>
                {qrError}
              </p>
              <button
                className="button outline space-top-sm"
                onClick={() => openPetQrModal(p!)}
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              {qrImageUrl ? (
                <img
                  src={qrImageUrl}
                  alt={`${p!.name}'s QR code`}
                  style={{ width: 200, height: 200, margin: "0.75rem auto", display: "block" }}
                />
              ) : (
                <QR value={p!.id} />
              )}
              <p className="muted">
                Token: {qrMeta?.qr_token || `FMP-${String(p!.id).padStart(5, "0")}`}
              </p>
              <button
                className="button primary full"
                onClick={async () => {
                  try {
                    const blob = await fetchPetQRImageBlob(p!.id, true);
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${p!.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-qr-tag.png`;
                    a.click();
                    URL.revokeObjectURL(url);
                    notify("QR tag PNG downloaded.");
                  } catch (err) {
                    notify(err instanceof Error ? err.message : "Failed to download QR tag.");
                  }
                }}
              >
                <Icon name="upload" size={17} /> Download QR tag (PNG)
              </button>
              {qrMeta?.public_url && (
                <button
                  className="button outline full space-top-sm"
                  onClick={() => {
                    window.history.pushState({}, "", `/pet/${qrMeta.qr_token}`);
                    setModal(null);
                    setPublicQrToken(qrMeta.qr_token);
                  }}
                >
                  Open public emergency profile <Icon name="external" size={16} />
                </button>
              )}
              <p className="fine-print">
                Anyone scanning this QR code opens the public emergency profile without logging in.
              </p>
            </>
          )}
        </div>
      );
    if (modal.type === "scan")
      return (
        <div className="modal-inner centered">
          <div className="square-icon mint large">
            <Icon name="qr" size={36} />
          </div>
          <h2>One scan. A way back home.</h2>
          <p className="muted">Camera simulation — choose a demo tag below.</p>
          <div className="scanner-frame">
            <Icon name="qr" size={100} />
            <span>Demo scanner · No camera access</span>
          </div>
          {pets.map((p) => (
            <button
              className="button outline full space-top-sm"
              key={p.id}
              onClick={() => {
                setScanCount((n) => n + 1);
                setModal({ type: "emergency", pet: p });
              }}
            >
              Scan {p.name}’s demo tag <Icon name="arrow" size={17} />
            </button>
          ))}
        </div>
      );
    if (modal.type === "lost")
      return (
        <div className="modal-inner">
          <span className="square-icon peach large">
            <Icon name={p!.lost ? "heart" : "pin"} size={30} />
          </span>
          <h2>
            {p!.lost ? "The best news: they’re home." : `Help ${p!.name} find their way home.`}
          </h2>
          <p className="muted">
            {p!.lost
              ? "Turn off Lost Mode and let the demo community know your friend is safe."
              : "Lost Mode highlights their profile and creates an alert on the community board. Alerts are demo-only; no real notifications are sent."}
          </p>
          {!p!.lost && (
            <>
              <Field
                label="Last seen near"
                name="location"
                value={lastSeen}
                onChange={(e) => setLastSeen(e.target.value)}
              />
              <label className="field">
                <span>Alert radius</span>
                <select value={alertRadius} onChange={(e) => setAlertRadius(e.target.value)}>
                  <option value="1">1 mile</option>
                  <option value="3">3 miles</option>
                  <option value="5">5 miles</option>
                  <option value="10">10 miles</option>
                </select>
              </label>
            </>
          )}
          <div className="modal-actions">
            <button className="button outline" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button
              className="button primary"
              onClick={() => {
                setPets((old) => old.map((x) => (x.id === p!.id ? { ...x, lost: !x.lost } : x)));
                if (!p!.lost)
                  setLostReports((old) => [
                    ...old,
                    {
                      name: p!.name,
                      detail: `${p!.breed} · Last seen near ${lastSeen || "Riverside Park"} · ${alertRadius}-mile alert`,
                      type: "Lost",
                      image: p!.image,
                    },
                  ]);
                else setLostReports((old) => old.filter((x) => x.name !== p!.name));
                notify(
                  p!.lost
                    ? "Welcome home! Lost Mode is now off."
                    : `Lost Mode on. ${alertRadius}-mile demo alert created near ${lastSeen || "Riverside Park"}.`,
                );
                setModal(null);
              }}
            >
              {p!.lost ? "Mark safely home" : "Activate Lost Mode"}
            </button>
          </div>
        </div>
      );
    if (modal.type.startsWith("delete"))
      return (
        <div className="modal-inner">
          <span className="square-icon peach large">
            <Icon name="help" size={30} />
          </span>
          <h2>{modal.title}</h2>
          <p className="muted">
            {modal.type === "deletePet" ||
            modal.type === "deleteMedical" ||
            modal.type === "deleteVaccination"
              ? "This permanently removes the record from your account. This action cannot be undone."
              : "This removes it from the current demo session. This action cannot be undone."}
          </p>
          <div className="modal-actions">
            <button
              className="button outline"
              onClick={() => setModal(null)}
              disabled={savingPet || savingHealth}
            >
              Keep it
            </button>
            <button
              className="button danger"
              disabled={savingPet || savingHealth}
              onClick={async () => {
                if (modal.type === "deletePet") {
                  setSavingPet(true);
                  try {
                    await deletePetApi(p!.id);
                    setPets((old) => old.filter((x) => x.id !== p!.id));
                    setModal(null);
                    notify("Removed successfully.");
                  } catch (err) {
                    notify(err instanceof Error ? err.message : "Failed to remove pet.");
                  } finally {
                    setSavingPet(false);
                  }
                  return;
                }
                if (modal.type === "deleteMedical") {
                  setSavingHealth(true);
                  try {
                    await deleteMedicalProfile(p!.id);
                    setMedicalProfile({
                      id: null,
                      pet_id: p!.id,
                      medical_conditions: "",
                      allergies: "",
                      emergency_instructions: "",
                    });
                    setModal(null);
                    notify("Medical information cleared.");
                  } catch (err) {
                    notify(err instanceof Error ? err.message : "Failed to clear medical info.");
                  } finally {
                    setSavingHealth(false);
                  }
                  return;
                }
                if (modal.type === "deleteVaccination" && modal.vaccination) {
                  setSavingHealth(true);
                  try {
                    await deleteVaccinationApi(modal.vaccination.id);
                    setVaccinations((old) => old.filter((v) => v.id !== modal.vaccination!.id));
                    setModal(null);
                    notify("Vaccination record removed.");
                  } catch (err) {
                    notify(
                      err instanceof Error ? err.message : "Failed to delete vaccination.",
                    );
                  } finally {
                    setSavingHealth(false);
                  }
                  return;
                }
                if (modal.type === "deleteRecord")
                  setRecords((old) => old.filter((_, i) => i !== Number(modal.text)));
                if (modal.type === "deleteService")
                  setServices((old) => old.filter((_, i) => i !== Number(modal.text)));
                setModal(null);
                notify("Removed successfully.");
              }}
            >
              {savingPet || savingHealth ? "Removing..." : "Yes, remove"}
            </button>
          </div>
        </div>
      );
    if (modal.type === "contact")
      return (
        <div className="modal-inner">
          <h2>{modal.title}</h2>
          <p className="muted">A secure connection, without sharing personal contact details.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              notify("Demo message prepared. No SMS, email, or real message was sent.");
              setModal(null);
            }}
          >
            <Field label="Your name (optional)" name="name" placeholder="How should we call you?" />
            <label className="field">
              <span>Your message</span>
              <textarea required minLength={5} placeholder="Hi, I think I found your pet…" />
            </label>
            <label className="checkbox-label">
              <input type="checkbox" /> Include simulated location: Riverside Park
            </label>
            <button className="button primary full">
              Send demo message <Icon name="message" size={17} />
            </button>
          </form>
        </div>
      );
    if (modal.type === "verify")
      return (
        <div className="modal-inner">
          <span className="square-icon mint large">
            <Icon name="shield" size={30} />
          </span>
          <h2>{modal.title}</h2>
          <p className="muted">Demo verification review</p>
          <div className="review-details">
            <p>
              <strong>Business registration</strong>
              <span>DEMO-2026-0142</span>
            </p>
            <p>
              <strong>Contact email</strong>
              <span>hello@organization.example</span>
            </p>
            <p>
              <strong>Credentials</strong>
              <span>Sample documents submitted</span>
            </p>
          </div>
          <div className="info-strip">
            <Icon name="help" size={18} />
            <p>Demo credentials only. No actual identity or license checks have been performed.</p>
          </div>
          <div className="modal-actions">
            {["Rejected", "Verified"].map((s) => (
              <button
                className={`button ${s === "Verified" ? "primary" : "outline"}`}
                key={s}
                onClick={() => {
                  setVerification((old) =>
                    old.map((x, i) => (i === Number(modal.text) ? { ...x, status: s } : x)),
                  );
                  setModal(null);
                  notify(`Organization ${s.toLowerCase()}.`);
                }}
              >
                {s === "Verified" ? "Approve organization" : "Reject request"}
              </button>
            ))}
          </div>
        </div>
      );
    if (modal.type === "businessDetail")
      return (
        <div className="modal-inner">
          <span className="square-icon mint large">
            <Icon name="store" size={30} />
          </span>
          <h2>{modal.title}</h2>
          <p className="muted">Thoughtful essentials and care for your best friend.</p>
          <div className="review-details">
            <p>
              <strong>Location</strong>
              <span>125 Oak Street, San Francisco</span>
            </p>
            <p>
              <strong>Hours</strong>
              <span>Monday – Saturday · 9 AM – 6 PM</span>
            </p>
            <p>
              <strong>Services</strong>
              <span>Pet essentials, nutrition & accessories</span>
            </p>
          </div>
          <button
            className="button primary full"
            onClick={() => {
              setModal(null);
              navigate("Messages");
            }}
          >
            Message business <Icon name="message" size={17} />
          </button>
        </div>
      );
    if (modal.type === "user")
      return (
        <div className="modal-inner">
          <h2>{modal.title}</h2>
          <p className="muted">Demo account management</p>
          <button
            className="button outline full"
            onClick={() => {
              notify("Demo password-reset notice prepared. No email sent.");
              setModal(null);
            }}
          >
            Prepare password reset
          </button>
          <button
            className="button danger full space-top-sm"
            onClick={() => {
              notify("Access suspended in this simulated action. No live account changed.");
              setModal(null);
            }}
          >
            Simulate account suspension
          </button>
        </div>
      );
    if (modal.type === "medical" && p)
      return (
        <div className="modal-inner">
          <h2>Medical & emergency info for {p.name}</h2>
          <p className="muted">
            Note: Medical conditions, allergies, and emergency instructions are displayed on{" "}
            {p.name}’s public QR emergency profile so finders can care for them safely.
          </p>
          <form
            className="space-top-sm"
            onSubmit={async (e) => {
              e.preventDefault();
              const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<
                string,
                string
              >;
              setSavingHealth(true);
              setHealthFormError("");
              try {
                const saved = await saveMedicalProfile(p.id, {
                  medical_conditions: data.medical_conditions.trim(),
                  allergies: data.allergies.trim(),
                  emergency_instructions: data.emergency_instructions.trim(),
                });
                setMedicalProfile(saved);
                setModal(null);
                notify("Medical information saved and synced to public emergency profile.");
              } catch (err) {
                setHealthFormError(
                  err instanceof Error ? err.message : "Could not save medical information.",
                );
              } finally {
                setSavingHealth(false);
              }
            }}
          >
            <Field
              label="Medical conditions"
              name="medical_conditions"
              defaultValue={medicalProfile?.medical_conditions || ""}
              placeholder="e.g. Mild asthma, takes daily medication"
            />
            <Field
              label="Allergies"
              name="allergies"
              defaultValue={medicalProfile?.allergies || ""}
              placeholder="e.g. Chicken, bee stings"
            />
            <Field
              label="Emergency instructions (for finders)"
              name="emergency_instructions"
              defaultValue={medicalProfile?.emergency_instructions || ""}
              placeholder="e.g. Approach calmly, do not feed chicken treats"
            />
            {healthFormError && (
              <p className="muted" style={{ color: "#b91c1c", marginTop: "0.5rem" }}>
                {healthFormError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button outline"
                onClick={() => setModal(null)}
                disabled={savingHealth}
              >
                Cancel
              </button>
              <button className="button primary" disabled={savingHealth}>
                {savingHealth ? "Saving..." : "Save medical info"} <Icon name="check" size={16} />
              </button>
            </div>
          </form>
        </div>
      );
    if (modal.type === "vaccination" && p) {
      const existingVac = modal.vaccination;
      return (
        <div className="modal-inner">
          <h2>{existingVac ? `Edit ${existingVac.vaccine_name}` : `Add vaccination for ${p.name}`}</h2>
          <p className="muted">Record administered vaccines and upcoming due dates.</p>
          <form
            className="space-top-sm"
            onSubmit={async (e) => {
              e.preventDefault();
              const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<
                string,
                string
              >;
              if (data.next_due_date < data.date_administered) {
                setHealthFormError("Next due date cannot be earlier than date administered.");
                return;
              }
              setSavingHealth(true);
              setHealthFormError("");
              try {
                const payload = {
                  vaccine_name: data.vaccine_name.trim(),
                  date_administered: data.date_administered,
                  next_due_date: data.next_due_date,
                  veterinarian: data.veterinarian.trim(),
                  notes: data.notes.trim(),
                };
                if (existingVac) {
                  const updated = await updateVaccination(existingVac.id, payload);
                  setVaccinations((old) =>
                    old.map((v) => (v.id === existingVac.id ? updated : v)),
                  );
                  notify("Vaccination record updated.");
                } else {
                  const created = await createVaccination(p.id, payload);
                  setVaccinations((old) => [created, ...old]);
                  notify("Vaccination record added.");
                }
                setModal(null);
              } catch (err) {
                setHealthFormError(
                  err instanceof Error ? err.message : "Could not save vaccination record.",
                );
              } finally {
                setSavingHealth(false);
              }
            }}
          >
            <Field
              label="Vaccine name"
              name="vaccine_name"
              required
              defaultValue={existingVac?.vaccine_name}
              placeholder="e.g. Rabies"
            />
            <div className="form-grid">
              <Field
                label="Date administered"
                name="date_administered"
                type="date"
                required
                defaultValue={existingVac?.date_administered}
              />
              <Field
                label="Next due date"
                name="next_due_date"
                type="date"
                required
                defaultValue={existingVac?.next_due_date}
              />
            </div>
            <Field
              label="Veterinarian or clinic (optional)"
              name="veterinarian"
              defaultValue={existingVac?.veterinarian}
              placeholder="e.g. Greenwood Veterinary Clinic"
            />
            <Field
              label="Notes (optional)"
              name="notes"
              defaultValue={existingVac?.notes}
              placeholder="Any reactions or booster notes"
            />
            {healthFormError && (
              <p className="muted" style={{ color: "#b91c1c", marginTop: "0.5rem" }}>
                {healthFormError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button outline"
                onClick={() => setModal(null)}
                disabled={savingHealth}
              >
                Cancel
              </button>
              <button className="button primary" disabled={savingHealth}>
                {savingHealth
                  ? "Saving..."
                  : existingVac
                    ? "Update vaccination"
                    : "Save vaccination"}{" "}
                <Icon name="check" size={16} />
              </button>
            </div>
          </form>
        </div>
      );
    }
    if (modal.type === "auth")
      return (
        <div className="modal-inner">
          <h2>{authMode === "login" ? "Sign in to FindMyPaw" : "Create your owner account"}</h2>
          <p className="muted">
            {authMode === "login"
              ? "Access and manage your registered pets."
              : "Register to create and protect your pet profiles."}
          </p>
          <div className="tabs wide-tabs space-top-sm">
            <button
              type="button"
              className={authMode === "login" ? "active" : ""}
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              className={authMode === "register" ? "active" : ""}
              onClick={() => {
                setAuthMode("register");
                setAuthError("");
              }}
            >
              Register
            </button>
          </div>
          <form
            className="space-top-sm"
            onSubmit={async (e) => {
              e.preventDefault();
              const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<
                string,
                string
              >;
              setAuthSubmitting(true);
              setAuthError("");
              try {
                const res =
                  authMode === "login"
                    ? await loginOwner({
                        username: data.username.trim(),
                        password: data.password,
                      })
                    : await registerOwner({
                        username: data.username.trim(),
                        email: data.email?.trim() || "",
                        first_name: data.first_name?.trim() || "",
                        password: data.password,
                      });
                setCurrentUser(res.user);
                setModal(null);
                notify(`Welcome, ${res.user.first_name || res.user.username}!`);
                await loadOwnerPets();
              } catch (err) {
                setAuthError(err instanceof Error ? err.message : "Authentication failed.");
              } finally {
                setAuthSubmitting(false);
              }
            }}
          >
            <Field label="Username" name="username" required placeholder="e.g. alex_morgan" />
            {authMode === "register" && (
              <>
                <Field label="Full name" name="first_name" placeholder="e.g. Alex Morgan" />
                <Field label="Email" name="email" type="email" placeholder="alex@example.com" />
              </>
            )}
            <Field
              label="Password"
              name="password"
              type="password"
              required
              placeholder={authMode === "register" ? "Minimum 8 characters" : "Enter your password"}
            />
            {authError && (
              <p className="muted" style={{ color: "#b91c1c", marginTop: "0.5rem" }}>
                {authError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button outline"
                onClick={() => setModal(null)}
                disabled={authSubmitting}
              >
                Cancel
              </button>
              <button className="button primary" disabled={authSubmitting}>
                {authSubmitting
                  ? "Please wait..."
                  : authMode === "login"
                    ? "Sign in"
                    : "Create account"}
                <Icon name="check" size={16} />
              </button>
            </div>
          </form>
        </div>
      );
    const titles: Record<string, string> = {
      pet: p ? `Edit ${p.name}’s profile` : "Make room for a little more love.",
      reminder: "A little reminder, a lot of care.",
      appointment: "Make time for their wellbeing.",
      report: "Help a friend find home.",
      service: "Add something they’ll love.",
      adoption: "A new beginning starts here.",
      family: "Care is better together.",
      note: "A thoughtful note for better care.",
      weight: "A little health check-in.",
    };
    return (
      <div className="modal-inner">
        <span className="eyebrow">THE LITTLE THINGS MATTER</span>
        <h2>{titles[modal.type] || "A little update"}</h2>
        <p className="muted">
          {modal.type === "appointment"
            ? modal.title || "Request a demo appointment with a nearby provider."
            : "Add the details below. You can always update them later."}
        </p>
        <form
          onSubmit={
            modal.type === "weight"
              ? (e) => {
                  e.preventDefault();
                  const d = new FormData(e.currentTarget);
                  setPets((old) =>
                    old.map((x) =>
                      x.name === d.get("pet") ? { ...x, weight: String(d.get("weight")) } : x,
                    ),
                  );
                  notify("Weight updated.");
                  setModal(null);
                }
              : saveForm
          }
        >
          {modal.type === "pet" && (
            <>
              <div className="form-grid">
                <Field
                  label="Pet’s name"
                  name="name"
                  required
                  defaultValue={p?.name}
                  placeholder="e.g. Buddy"
                />
                <Field
                  label="Breed"
                  name="breed"
                  required
                  defaultValue={p?.breed}
                  placeholder="e.g. Golden Retriever"
                />
                <Field
                  label="Age"
                  name="age"
                  required
                  defaultValue={p?.age}
                  placeholder="e.g. 3 years"
                />
                <label className="field">
                  <span>Gender</span>
                  <select name="gender" defaultValue={p?.gender || "Male"}>
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </label>
                <Field
                  label="Weight (kg)"
                  name="weight"
                  type="number"
                  min="0.1"
                  step="0.1"
                  required
                  defaultValue={p?.weight}
                />
                <Field
                  label="Allergies"
                  name="allergy"
                  defaultValue={p?.allergy}
                  placeholder="None known"
                />
              </div>
              <Field
                label="Health conditions / care notes"
                name="condition"
                defaultValue={p?.condition}
              />
              <PhotoUpload defaultPreview={p?.image || ""} />
              {petFormError && (
                <p className="muted" style={{ color: "#b91c1c", marginTop: "0.5rem" }}>
                  {petFormError}
                </p>
              )}
            </>
          )}
          {["reminder", "appointment", "note", "weight"].includes(modal.type) && (
            <label className="field">
              <span>Pet</span>
              <select name="pet">
                {pets.map((p) => (
                  <option key={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
          )}
          {modal.type === "reminder" && (
            <>
              <Field
                label="Reminder title"
                name="title"
                required
                placeholder="e.g. Annual vaccination"
              />
              <label className="field">
                <span>Care type</span>
                <select name="type">
                  <option>Vaccination</option>
                  <option>Treatment</option>
                  <option>Appointment</option>
                  <option>Other</option>
                </select>
              </label>
            </>
          )}
          {modal.type === "appointment" && (
            <>
              <label className="field">
                <span>Service</span>
                <select name="service">
                  <option>Wellness checkup</option>
                  <option>Annual vaccination</option>
                  <option>Grooming appointment</option>
                  <option>Nutrition consultation</option>
                </select>
              </label>
              <Field
                label="Clinic / provider"
                name="provider"
                required
                defaultValue={modal.title || "Greenwood Veterinary Clinic"}
              />
            </>
          )}
          {["reminder", "appointment"].includes(modal.type) && (
            <div className="form-grid">
              <Field
                label="Date"
                name="date"
                type="date"
                min="2026-06-12"
                defaultValue="2026-06-18"
                required
              />
              <Field label="Time" name="time" type="time" defaultValue="10:00" required />
            </div>
          )}
          {modal.type === "report" && (
            <>
              <label className="field">
                <span>Report type</span>
                <select name="type">
                  <option>Found</option>
                  <option>Lost</option>
                </select>
              </label>
              <Field label="Pet name (or a nickname)" name="name" required />
              <Field label="Breed, color & identifying details" name="description" required />
              <Field label="Last seen / found location" name="location" required />
              <PhotoUpload />
            </>
          )}
          {modal.type === "service" && (
            <>
              <Field label="Service / product name" name="name" required />
              <div className="form-grid">
                <Field label="Price ($)" name="price" type="number" min="0" step="0.01" required />
                <Field
                  label="Stock / available slots"
                  name="stock"
                  type="number"
                  min="0"
                  required
                />
              </div>
            </>
          )}
          {modal.type === "adoption" && (
            <>
              <Field label="Pet name" name="name" required />
              <Field label="Breed, age & a little about them" name="description" required />
              <PhotoUpload />
            </>
          )}
          {modal.type === "family" && (
            <>
              <Field label="Family member’s email" name="email" type="email" required />
              <label className="field">
                <span>Access</span>
                <select>
                  <option>View profiles & manage care</option>
                  <option>View profiles only</option>
                </select>
              </label>
              <p className="fine-print">Simulated invitation only. No email is sent.</p>
            </>
          )}
          {modal.type === "note" && (
            <>
              <label className="checkbox-label">
                <input type="checkbox" required /> I confirm the owner has authorized this demo
                medical note.
              </label>
              <Field label="Note title" name="title" required />
              <label className="field">
                <span>Clinical notes</span>
                <textarea name="notes" required />
              </label>
            </>
          )}
          {modal.type === "weight" && (
            <Field label="Weight (kg)" name="weight" type="number" min="0.1" step="0.1" required />
          )}
          <div className="modal-actions">
            <button
              type="button"
              className="button outline"
              onClick={() => {
                setPetFormError("");
                setModal(null);
              }}
              disabled={savingPet}
            >
              Cancel
            </button>
            <button className="button primary" disabled={savingPet}>
              {savingPet
                ? "Saving..."
                : modal.type === "appointment"
                  ? "Request appointment"
                  : modal.type === "family"
                    ? "Prepare invitation"
                    : "Save details"}
              <Icon name="check" size={16} />
            </button>
          </div>
        </form>
      </div>
    );
  }
  if (publicQrToken) {
    return (
      <div className="app-shell" style={{ display: "block", padding: "2rem 1rem" }}>
        <div className="panel" style={{ maxWidth: 560, margin: "0 auto", overflow: "hidden", padding: 0 }}>
          {publicLoading ? (
            <div className="modal-inner centered">
              <h2>Loading emergency pet profile...</h2>
              <p className="muted">Please wait while we retrieve the pet’s safety details.</p>
            </div>
          ) : publicError || !publicProfile ? (
            <div className="modal-inner centered">
              <span className="square-icon peach large">
                <Icon name="help" size={30} />
              </span>
              <h2>QR tag not found</h2>
              <p className="muted">
                {publicError || "This QR tag is invalid or no longer active."}
              </p>
              <button
                className="button primary space-top-sm"
                onClick={() => {
                  window.history.pushState({}, "", "/");
                  setPublicQrToken("");
                }}
              >
                Go to FindMyPaw
              </button>
            </div>
          ) : (
            <>
              <div className="profile-cover">
                <img src={publicProfile.image || dogImage} alt={publicProfile.name} />
                <span className="pill white">Emergency pet profile</span>
              </div>
              <div className="modal-inner">
                <div className="section-heading">
                  <div>
                    <h2>Hi, I’m {publicProfile.name}.</h2>
                    <p className="muted">
                      {[publicProfile.breed, publicProfile.age, publicProfile.gender]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <span className={`pill ${publicProfile.lost ? "peach" : "mint"}`}>
                    {publicProfile.lost ? "Looking for home" : "Protected"}
                  </span>
                </div>
                <div className="emergency-details">
                  {publicProfile.health_available === false ? (
                    <div>
                      <Icon name="heart" />
                      <span>
                        Medical information
                        <strong>Medical information is temporarily unavailable.</strong>
                      </span>
                    </div>
                  ) : (
                    <>
                      <div>
                        <Icon name="heart" />
                        <span>
                          Medical conditions
                          <strong>
                            {publicProfile.medical_conditions ||
                              publicProfile.condition ||
                              "None recorded"}
                          </strong>
                        </span>
                      </div>
                      <div>
                        <Icon name="shield" />
                        <span>
                          Allergies
                          <strong>
                            {publicProfile.allergies ||
                              publicProfile.allergy ||
                              "None recorded"}
                          </strong>
                        </span>
                      </div>
                      <div>
                        <Icon name="paw" />
                        <span>
                          Emergency instructions
                          <strong>
                            {publicProfile.emergency_instructions ||
                              "Please approach gently and offer water. Keep on a lead."}
                          </strong>
                        </span>
                      </div>
                    </>
                  )}
                </div>
                <p className="fine-print">
                  Public emergency profile · No login or app installation required.
                </p>
                <button
                  className="button outline full space-top-sm"
                  onClick={() => {
                    window.history.pushState({}, "", "/");
                    setPublicQrToken("");
                  }}
                >
                  Go to FindMyPaw
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="app-shell">
      {mobileMenu && <div className="sidebar-overlay" onClick={() => setMobileMenu(false)} />}
      <aside className={`sidebar ${mobileMenu ? "mobile-open" : ""}`}>
        <button className="brand" onClick={() => navigate(role === "Pet owner" ? "Home" : "Overview")}>
          <span className="brand-icon">
            <Icon name="paw" size={27} />
          </span>
          <span>
            findmy<span>paw</span>
            <small>LOVE THEM. TAG THEM. FIND THEM.</small>
          </span>
        </button>
        <div className="workspace">
          <span className="workspace-icon">
            <Icon
              name={role === "Pet owner" ? "pets" : role === "Finder" ? "qr" : "store"}
              size={20}
            />
          </span>
          <label>
            <small>YOUR SPACE</small>
            <select
              aria-label="Switch demo role"
              value={role}
              onChange={(e) => changeRole(e.target.value)}
            >
              {roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="nav-label">{role === "Pet owner" ? "YOUR FINDMYPAW" : "YOUR EVERYDAY"}</div>
        <nav>
          {nav.map(([label, icon]) => (
            <button
              className={page === label ? "active" : ""}
              onClick={() => navigate(label)}
              key={label}
            >
              <Icon name={icon} size={19} />
              <span>{label}</span>
              {label === "Messages" && <span className="nav-count">2</span>}
              {page === label && <span className="active-dot" />}
            </button>
          ))}
        </nav>
        {role !== "Pet owner" && <>
        <div className="nav-label discover-label">A LITTLE PEACE OF MIND</div>
        <nav className="commerce-nav">
          <button
            className={page === "Collar store" ? "active" : ""}
            onClick={() => navigate("Collar store")}
          >
            <Icon name="store" size={19} /> Collar store{" "}
            {commerce.cartQty > 0 && <span className="nav-count">{commerce.cartQty}</span>}
          </button>
          <button
            className={page === "My orders" ? "active" : ""}
            onClick={() => navigate("My orders")}
          >
            <Icon name="calendar" size={19} /> My orders
          </button>
          <button
            className={page === "Activate a collar" ? "active" : ""}
            onClick={() => navigate("Activate a collar")}
          >
            <Icon name="qr" size={19} /> Activate a collar
          </button>
          <button
            className={page === "Plans & membership" ? "active" : ""}
            onClick={() => navigate("Plans & membership")}
          >
            <Icon name="shield" size={19} />{" "}
            {role === "Veterinarian" || role === "Shop / Groomer"
              ? "Business membership"
              : "Plans & membership"}
          </button>
          {role !== "Veterinarian" && role !== "Shop / Groomer" && (
            <button
              className={page === "Business plans" ? "active" : ""}
              onClick={() => navigate("Business plans")}
            >
              <Icon name="store" size={19} /> Business plans
            </button>
          )}
          {role === "Admin" && (
            <button
              className={page === "Commerce admin" ? "active" : ""}
              onClick={() => navigate("Commerce admin")}
            >
              <Icon name="activity" size={19} /> Commerce admin
            </button>
          )}
        </nav>
        </>}
        {role !== "Pet owner" && <>
        <div className="nav-label discover-label">A LITTLE MORE</div>
        <nav>
          <button
            className={page === "Explore nearby" ? "active" : ""}
            onClick={() => navigate("Explore nearby")}
          >
            <Icon name="pin" size={19} /> Explore nearby <Icon name="external" size={13} />
          </button>
          <button
            className={page === "AI care guide" ? "active" : ""}
            onClick={() => navigate("AI care guide")}
          >
            <Icon name="sparkles" size={19} /> AI care guide <span className="new-label">NEW</span>
          </button>
        </nav>
        </>}
        <div className="sidebar-bottom">
          {role !== "Pet owner" && <div className="sidebar-note">
            <span className="note-paw">
              <Icon name="paw" size={20} />
            </span>
            <strong>
              Little tags.
              <br />
              Life-changing reunions.
            </strong>
            <p>
              Because every paw
              <br />
              deserves a way home.
            </p>
            <button onClick={() => navigate("QR tags")}>
              Discover QR tags <Icon name="arrow" size={14} />
            </button>
          </div>}
          <nav>
            {role !== "Pet owner" && <button
              onClick={() => navigate("Settings")}
              className={page === "Settings" ? "active" : ""}
            >
              <Icon name="settings" size={19} /> Settings
            </button>}
            {role !== "Pet owner" && <button
              onClick={() => navigate("Help & support")}
              className={page === "Help & support" ? "active" : ""}
            >
              <Icon name="help" size={19} /> Help & support
            </button>}
          </nav>
          <button
            className="sidebar-profile"
            onClick={() => {
              if (!currentUser) {
                setAuthMode("login");
                setAuthError("");
                setModal({ type: "auth" });
              } else {
                navigate(role === "Pet owner" ? "Profile" : "Settings");
              }
            }}
          >
            <span className="avatar user-avatar">
              {currentUser
                ? (currentUser.first_name || currentUser.username).slice(0, 2).toUpperCase()
                : "SI"}
            </span>
            <span>
              <strong>
                {currentUser ? currentUser.first_name || currentUser.username : "Sign in"}
              </strong>
              <small>{currentUser ? role : "Owner account"}</small>
            </span>
            <Icon name="chevron" size={15} />
          </button>
          {currentUser && (
            <button className="text-button" onClick={handleLogout} style={{ marginTop: "0.5rem" }}>
              <Icon name="logout" size={15} /> Sign out
            </button>
          )}
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <button
            className="mobile-menu icon-button"
            aria-label="Open menu"
            onClick={() => setMobileMenu(true)}
          >
            <Icon name="menu" />
          </button>
          <div className="breadcrumbs">
            <span>My workspace</span>
            <Icon name="chevron" size={12} />
            <strong>{page}</strong>
          </div>
          <div className="topbar-actions">
            <div className="commerce-top-links">
              <button onClick={() => navigate("Collar store")}>Collar store</button>
              <button onClick={() => navigate("Cart")}>Bag ({commerce.cartQty})</button>
            </div>
            <span className="demo-badge">
              <span /> Demo workspace
            </span>
            <button
              className="notification-button icon-button"
              aria-label="Notifications"
              onClick={() => setNotifications(!notifications)}
            >
              <Icon name="bell" size={21} />
              <i />
            </button>
            <span className="header-divider" />
            <button
              className="avatar user-avatar"
              aria-label="Your profile"
              onClick={() => navigate(role === "Pet owner" ? "Profile" : "Settings")}
            >
              AM
            </button>
          </div>
          {notifications && (
            <section className="notifications panel">
              <div className="section-heading">
                <h3>A little heads-up</h3>
                <button className="icon-button" onClick={() => setNotifications(false)}>
                  <Icon name="close" size={16} />
                </button>
              </div>
              <p>Buddy’s vaccination is coming up on June 18.</p>
              <p>Your pets’ QR tags are active and ready.</p>
              <small>Demo notifications · No push service connected</small>
              <button
                className="text-button"
                onClick={() => {
                  setNotifications(false);
                  navigate("Health & care");
                }}
              >
                View care reminders <Icon name="arrow" size={15} />
              </button>
            </section>
          )}
        </header>
        <main>
          <div className="greeting-line">
            <span>{role === "Pet owner" ? "LOVE THEM. TAG THEM. FIND THEM." : role.toUpperCase() + " WORKSPACE"}</span>
            <span className="today">
              <Icon name="calendar" size={14} /> Friday, June 12, 2026
            </span>
          </div>
          {role !== "Pet owner" && <nav className="mobile-commerce-links" aria-label="Store and membership">
            {[
              "Collar store",
              "Cart",
              "My orders",
              "Activate a collar",
              "Plans & membership",
              ...(role === "Admin" ? ["Commerce admin"] : []),
            ].map((destination) => (
              <button
                key={destination}
                className={page === destination ? "active" : ""}
                onClick={() => navigate(destination)}
              >
                {destination === "Cart"
                  ? `Bag (${commerce.cartQty})`
                  : destination === "Plans & membership"
                    ? "Membership"
                    : destination}
              </button>
            ))}
          </nav>}
          {renderPage()}
          <footer>
            <span>Made for the ones who make our lives whole.</span>
            <span>
              <Icon name="paw" size={13} /> FindMyPaw <i /> Love them, Tag them, Find them.
            </span>
          </footer>
        </main>
      </div>
      <nav className="bottom-nav">
        {(role === "Pet owner"
          ? [
              ["Home", "home"],
              ["My Pets", "pets"],
              ["My QR Tag", "qr"],
              ["Shop", "store"],
              ["Profile", "settings"],
            ]
          : nav.slice(0, 5)
        ).map(([p, i]) => (
          <button key={p} className={page === p ? "active" : ""} onClick={() => navigate(p)}>
            <Icon name={i as IconName} size={21} />
            <span>{p === "My QR Tag" ? "QR Tag" : p === "My Pets" ? "Pets" : p}</span>
          </button>
        ))}
      </nav>
      {modal && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setModal(null);
          }}
        >
          <section
            className={`modal ${modal.type === "petDetail" || modal.type === "emergency" ? "profile-modal" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={modal.title || modal.type}
          >
            <button
              className="modal-close icon-button"
              aria-label="Close dialog"
              onClick={() => setModal(null)}
            >
              <Icon name="close" size={20} />
            </button>
            {modalContent()}
          </section>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <span>
            <Icon name="check" size={18} />
          </span>
          {toast}
          <button aria-label="Dismiss" onClick={() => setToast("")}>
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="field">
      <span>
        {label}
        {props.required && <b> *</b>}
      </span>
      <input {...props} />
    </label>
  );
}
function Empty({
  title,
  text,
  action,
  onClick,
}: {
  title: string;
  text: string;
  action?: string;
  onClick?: () => void;
}) {
  return (
    <div className="empty-state">
      <span className="square-icon mint large">
        <Icon name="paw" size={30} />
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
      {action && (
        <button className="button primary" onClick={onClick}>
          {action}
          <Icon name="arrow" size={16} />
        </button>
      )}
    </div>
  );
}
function PhotoUpload({ defaultPreview = "" }: { defaultPreview?: string }) {
  const [preview, setPreview] = useState(defaultPreview);
  return (
    <div className="photo-upload">
      <label className="field">
        <span>Pet photo (optional)</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              const reader = new FileReader();
              reader.onload = () => setPreview(String(reader.result));
              reader.readAsDataURL(e.target.files[0]);
            }
          }}
        />
      </label>
      <input type="hidden" name="photo" value={preview} />
      {preview && <img src={preview} alt="Photo preview" />}
    </div>
  );
}
function QR({ value }: { value: number }) {
  return (
    <svg
      id={`qr-${value}`}
      className="qr-code"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 116 116"
      role="img"
      aria-label="Demo QR-style illustration, not scannable"
    >
      <rect width="116" height="116" rx="8" fill="white" />
      {Array.from({ length: 25 * 25 }, (_, i) => {
        const x = i % 25,
          y = Math.floor(i / 25);
        if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) return null;
        return (x * y + x * 3 + y * 7 + value) % 7 < 3 ? (
          <rect key={i} x={8 + x * 4} y={8 + y * 4} width="4" height="4" fill="#167c70" />
        ) : null;
      })}
      {[
        [8, 8],
        [80, 8],
        [8, 80],
      ].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="28" height="28" rx="3" fill="#167c70" />
          <rect x={x + 4} y={y + 4} width="20" height="20" rx="1" fill="white" />
          <rect x={x + 8} y={y + 8} width="12" height="12" rx="1" fill="#167c70" />
        </g>
      ))}
      <rect x="45" y="45" width="27" height="27" rx="6" fill="white" />
      <g transform="translate(47 47)" fill="#167c70">
        <ellipse cx="11" cy="14" rx="5" ry="4" />
        <ellipse cx="5" cy="8" rx="2" ry="3" />
        <ellipse cx="10" cy="5" rx="2" ry="3" />
        <ellipse cx="15" cy="5" rx="2" ry="3" />
        <ellipse cx="19" cy="9" rx="2" ry="3" />
      </g>
    </svg>
  );
}
function DemoMap() {
  return (
    <section className="demo-map">
      <div className="map-river" />
      <div className="map-road r1" />
      <div className="map-road r2" />
      <div className="map-road r3" />
      <div className="map-road r4" />
      <span className="map-label l1">RIVERSIDE PARK</span>
      <span className="map-label l2">OAK STREET</span>
      <span className="map-marker">
        <Icon name="paw" size={24} />
      </span>
      <span className="map-caption">
        <Icon name="pin" size={15} /> Illustrative map · No live GPS data
      </span>
    </section>
  );
}
