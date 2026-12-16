"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "vizitorz_travel_planner_v2";

const defaultChecklist = [
  "Government ID proof",
  "Mobile phone and charger",
  "Water bottle",
  "Comfortable clothes",
  "Necessary medicines",
  "Booking confirmations",
];

const guides = [
  {
    icon: "🗺️",
    title: "Plan Your Destination",
    description:
      "Research your destination, nearby attractions, travel distance and available facilities before starting your journey.",
  },
  {
    icon: "🚆",
    title: "Choose Transportation",
    description:
      "Compare trains, buses and other transport options. Check schedules and book tickets through trusted platforms.",
  },
  {
    icon: "🏨",
    title: "Arrange Accommodation",
    description:
      "Choose accommodation according to your budget and location. Check reviews, facilities and cancellation policies.",
  },
  {
    icon: "🌦️",
    title: "Check the Weather",
    description:
      "Check the weather forecast before travelling. Carry suitable clothing and prepare for seasonal conditions.",
  },
  {
    icon: "💰",
    title: "Prepare Your Budget",
    description:
      "Estimate transportation, accommodation, food, entry tickets and emergency expenses before travelling.",
  },
  {
    icon: "📍",
    title: "Explore Nearby Places",
    description:
      "Find attractions near your destination and organise them into a practical itinerary.",
  },
];

const rules = [
  {
    icon: "♻️",
    title: "Protect Nature",
    description:
      "Avoid littering. Use dustbins and do not damage plants, forests or natural surroundings.",
  },
  {
    icon: "🏛️",
    title: "Respect Heritage",
    description:
      "Do not damage monuments, forts, caves, sculptures or historical structures.",
  },
  {
    icon: "🛡️",
    title: "Follow Safety Instructions",
    description:
      "Follow official warnings, restricted-area signs and instructions from local authorities.",
  },
  {
    icon: "🤝",
    title: "Respect Local Culture",
    description:
      "Respect local traditions, communities, customs and religious places.",
  },
  {
    icon: "🚯",
    title: "Avoid Plastic Waste",
    description:
      "Reduce single-use plastic and keep beaches, hills and public places clean.",
  },
  {
    icon: "📸",
    title: "Photography Rules",
    description:
      "Check photography restrictions before taking pictures at religious, historical or protected places.",
  },
];

const initialData = {
  checklist: defaultChecklist.map((text, index) => ({
    id: index + 1,
    text,
    done: false,
  })),
  itinerary: [],
  expenses: [],
  notes: [],
};

function newId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

export default function TravelNotesPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [data, setData] = useState(initialData);
  const [loaded, setLoaded] = useState(false);

  const [checklistInput, setChecklistInput] = useState("");
  const [planInput, setPlanInput] = useState("");
  const [planDate, setPlanDate] = useState("");
  const [expenseName, setExpenseName] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [editingNote, setEditingNote] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        setData({
          ...initialData,
          ...parsed,
        });
      }
    } catch (error) {
      console.error("Unable to load travel planner:", error);
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, loaded]);

  const totalExpenses = data.expenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const completedTasks = data.checklist.filter(
    (item) => item.done
  ).length;

  const progress = data.checklist.length
    ? Math.round((completedTasks / data.checklist.length) * 100)
    : 0;

  const tabs = [
    ["overview", "🏠", "Overview"],
    ["guides", "🧭", "Travel Guide"],
    ["rules", "📋", "Travel Rules"],
    ["checklist", "🎒", "Checklist"],
    ["itinerary", "📅", "Itinerary"],
    ["budget", "💰", "Budget"],
    ["notes", "📝", "My Notes"],
  ];

  function addChecklistItem(e) {
    e.preventDefault();
    if (!checklistInput.trim()) return;

    setData((prev) => ({
      ...prev,
      checklist: [
        ...prev.checklist,
        {
          id: newId(),
          text: checklistInput.trim(),
          done: false,
        },
      ],
    }));

    setChecklistInput("");
  }

  function toggleChecklist(id) {
    setData((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id
          ? { ...item, done: !item.done }
          : item
      ),
    }));
  }

  function deleteChecklist(id) {
    setData((prev) => ({
      ...prev,
      checklist: prev.checklist.filter(
        (item) => item.id !== id
      ),
    }));
  }

  function addItinerary(e) {
    e.preventDefault();
    if (!planInput.trim()) return;

    setData((prev) => ({
      ...prev,
      itinerary: [
        ...prev.itinerary,
        {
          id: newId(),
          activity: planInput.trim(),
          date: planDate,
        },
      ],
    }));

    setPlanInput("");
    setPlanDate("");
  }

  function deleteItinerary(id) {
    setData((prev) => ({
      ...prev,
      itinerary: prev.itinerary.filter(
        (item) => item.id !== id
      ),
    }));
  }

  function addExpense(e) {
    e.preventDefault();

    const amount = Number(expenseAmount);

    if (!expenseName.trim() || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    setData((prev) => ({
      ...prev,
      expenses: [
        ...prev.expenses,
        {
          id: newId(),
          name: expenseName.trim(),
          amount,
        },
      ],
    }));

    setExpenseName("");
    setExpenseAmount("");
  }

  function deleteExpense(id) {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter(
        (item) => item.id !== id
      ),
    }));
  }

  function saveNote(e) {
    e.preventDefault();

    if (!noteTitle.trim() || !noteContent.trim()) return;

    if (editingNote !== null) {
      setData((prev) => ({
        ...prev,
        notes: prev.notes.map((note) =>
          note.id === editingNote
            ? {
                ...note,
                title: noteTitle.trim(),
                content: noteContent.trim(),
              }
            : note
        ),
      }));
    } else {
      setData((prev) => ({
        ...prev,
        notes: [
          {
            id: newId(),
            title: noteTitle.trim(),
            content: noteContent.trim(),
            date: new Date().toLocaleDateString("en-IN"),
          },
          ...prev.notes,
        ],
      }));
    }

    setEditingNote(null);
    setNoteTitle("");
    setNoteContent("");
  }

  function editNote(note) {
    setEditingNote(note.id);
    setNoteTitle(note.title);
    setNoteContent(note.content);
  }

  function deleteNote(id) {
    if (!window.confirm("Delete this travel note?")) return;

    setData((prev) => ({
      ...prev,
      notes: prev.notes.filter((note) => note.id !== id),
    }));

    if (editingNote === id) {
      setEditingNote(null);
      setNoteTitle("");
      setNoteContent("");
    }
  }

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading Travel Notes...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF5EB] text-slate-800">

      {/* HERO WITH BACKGROUND IMAGE BEHIND NAVBAR */}
      {/* TRAVEL NOTES HERO IMAGE */}
<section className="relative -mt-20 w-full overflow-hidden bg-[#102e28]">

  {/* Full Image - No Cropping */}
  <img
    src="/images/travel.png"
    alt="Travel Smarter Explore Better"
    className="block h-auto w-full object-contain"
  />
  <div className="absolute inset-0 bg-black/15"/>

</section>

{/* TRAVEL NOTES INTRODUCTION */}
<section className="bg-[#FAF5EB] px-5 py-14 md:px-8 md:py-20">

  <div className="mx-auto max-w-7xl">

    <div className="mx-auto max-w-3xl text-center">

      <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">
        Your Personal Travel Companion
      </span>

      <h1 className="mt-6 text-4xl font-black leading-tight text-[#153d32] md:text-6xl">
        Plan Your Journey.
        <br />
        <span className="text-emerald-600">
          Travel With Confidence.
        </span>
      </h1>

      <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
        Your complete travel planning companion.
        Discover useful guides, understand travel rules,
        prepare your checklist and organise your next
        Maharashtra adventure.
      </p>

      <button
        onClick={() => setActiveTab("guides")}
        className="mt-8 rounded-xl bg-[#153d32] px-7 py-4 font-bold text-white shadow-lg transition hover:bg-emerald-800"
      >
        Explore Travel Guides →
      </button>

    </div>

    {/* TRAVEL FEATURES */}
    <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4">

      {[
        ["🧭", "Travel Guides"],
        ["📋", "Travel Rules"],
        ["🎒", "Travel Checklist"],
        ["💰", "Trip Budget"],
      ].map(([icon, title]) => (
        <div
          key={title}
          className="rounded-2xl border border-slate-200 bg-[#F8F0E2] p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
        >
          <span className="text-4xl">{icon}</span>

          <h3 className="mt-4 font-bold text-[#153d32]">
            {title}
          </h3>
        </div>
      ))}

    </div>

  </div>

</section>
      {/* MAIN CONTENT */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">

        {/* STATISTICS */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon="🎒"
            title="Checklist Progress"
            value={`${progress}%`}
            subtitle={`${completedTasks} of ${data.checklist.length} completed`}
          />

          <StatCard
            icon="📅"
            title="Planned Activities"
            value={data.itinerary.length}
            subtitle="Activities in your itinerary"
          />

          <StatCard
            icon="💰"
            title="Total Expenses"
            value={`₹${totalExpenses.toLocaleString("en-IN")}`}
            subtitle="Recorded trip expenses"
          />

          <StatCard
            icon="📝"
            title="Personal Notes"
            value={data.notes.length}
            subtitle="Notes saved in your planner"
          />
        </div>

        {/* NAVIGATION TABS */}
        <div className="mt-10 overflow-x-auto rounded-2xl border border-slate-200 bg-[#F8F0E2] p-2 shadow-sm">
          <div className="flex min-w-max gap-2">
            {tabs.map(([id, icon, label]) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  activeTab === id
                    ? "bg-[#153d32] text-white"
                    : "text-slate-600 hover:bg-emerald-50"
                }`}
              >
                {icon} {label}
              </button>
            ))}
          </div>
        </div>

        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="YOUR JOURNEY STARTS HERE"
              title="Your Travel Planning Space"
              description="Everything you need to prepare for a comfortable and organised journey."
            />

            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[
                ["🧭", "Travel Guide", "Learn how to plan your trip and choose transport.", "guides"],
                ["📋", "Travel Rules", "Understand safety guidelines and responsible tourism.", "rules"],
                ["🎒", "Travel Checklist", "Prepare everything you need before travelling.", "checklist"],
                ["📅", "Trip Itinerary", "Organise your activities and travel schedule.", "itinerary"],
                ["💰", "Trip Budget", "Record expenses and manage your spending.", "budget"],
                ["📝", "My Travel Notes", "Save your personal reminders and travel ideas.", "notes"],
              ].map(([icon, title, description, tab]) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="rounded-3xl border border-slate-200 bg-[#F8F0E2] p-7 text-left shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
                >
                  <span className="text-4xl">{icon}</span>
                  <h3 className="mt-5 text-xl font-bold">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {description}
                  </p>
                  <span className="mt-6 inline-block font-bold text-emerald-700">
                    Open Section →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TRAVEL GUIDES */}
        {activeTab === "guides" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="TRAVEL SMARTER"
              title="Complete Travel Guide"
              description="Useful guidance to help you prepare for your journey."
            />

            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide) => (
                <InfoCard key={guide.title} item={guide} />
              ))}
            </div>

            <div className="mt-8 rounded-3xl bg-amber-50 p-7 ring-1 ring-amber-200">
              <h3 className="text-xl font-bold text-amber-900">
                💡 Before You Leave
              </h3>
              <p className="mt-3 text-sm leading-7 text-amber-800">
                Confirm your bookings, check local weather,
                verify opening hours and check official travel
                advisories for your destination.
              </p>
            </div>
          </div>
        )}

        {/* TRAVEL RULES */}
        {activeTab === "rules" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="RESPONSIBLE TOURISM"
              title="Travel Rules & Guidelines"
              description="Important guidelines to keep yourself, other visitors and destinations safe."
            />

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {rules.map((rule) => (
                <InfoCard key={rule.title} item={rule} />
              ))}
            </div>

            <div className="mt-8 rounded-3xl bg-red-50 p-7 ring-1 ring-red-100">
              <h3 className="text-xl font-bold text-red-900">
                ⚠️ Important Safety Reminder
              </h3>
              <p className="mt-3 text-sm leading-7 text-red-800">
                Never enter restricted areas, climb closed
                structures or ignore weather and safety warnings.
                Always follow instructions from local authorities.
              </p>
            </div>
          </div>
        )}

        {/* CHECKLIST */}
        {activeTab === "checklist" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="GET READY"
              title="My Travel Checklist"
              description="Add your travel essentials and tick them off as you prepare."
            />

            <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_300px]">
              <div className="rounded-3xl border bg-[#F8F0E2] p-6 shadow-sm">
                <form
                  onSubmit={addChecklistItem}
                  className="flex flex-col gap-3 sm:flex-row"
                >
                  <input
                    value={checklistInput}
                    onChange={(e) => setChecklistInput(e.target.value)}
                    placeholder="Add an item..."
                    className="min-w-0 flex-1 rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                  />

                  <button className="rounded-xl bg-[#153d32] px-6 py-3 font-bold text-white">
                    + Add Item
                  </button>
                </form>

                <div className="mt-7 space-y-3">
                  {data.checklist.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl bg-slate-50 p-4"
                    >
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => toggleChecklist(item.id)}
                        className="h-5 w-5 accent-emerald-700"
                      />

                      <span className={`flex-1 text-sm ${
                        item.done ? "text-slate-400 line-through" : "font-medium"
                      }`}>
                        {item.text}
                      </span>

                      <button
                        onClick={() => deleteChecklist(item.id)}
                        className="text-sm font-bold text-red-500"
                      >
                        Remove
                      </button>
                    </div>
                  ))}

                  {data.checklist.length === 0 && (
                    <EmptyState text="Your checklist is empty. Add your first item!" />
                  )}
                </div>
              </div>

              <div className="h-fit rounded-3xl bg-[#153d32] p-7 text-white">
                <p className="text-sm text-emerald-200">
                  Preparation Progress
                </p>

                <p className="mt-3 text-5xl font-black">{progress}%</p>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#F8F0E2]/20">
                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="mt-4 text-sm text-slate-300">
                  {completedTasks} completed out of {data.checklist.length} items.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ITINERARY */}
        {activeTab === "itinerary" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="ORGANISE YOUR JOURNEY"
              title="My Travel Itinerary"
              description="Add places and activities to organise your upcoming trip."
            />

            <div className="mt-8 rounded-3xl border bg-[#F8F0E2] p-6 shadow-sm">
              <form
                onSubmit={addItinerary}
                className="grid gap-3 md:grid-cols-[1fr_220px_auto]"
              >
                <input
                  value={planInput}
                  onChange={(e) => setPlanInput(e.target.value)}
                  placeholder="Example: Visit Gateway of India"
                  className="rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <input
                  type="date"
                  value={planDate}
                  onChange={(e) => setPlanDate(e.target.value)}
                  className="rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <button className="rounded-xl bg-[#153d32] px-6 py-3 font-bold text-white">
                  + Add Plan
                </button>
              </form>

              <div className="mt-8 space-y-4">
                {data.itinerary.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 rounded-2xl border p-5"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 font-black text-emerald-800">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="flex-1">
                      <h3 className="font-bold">{item.activity}</h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {item.date || "Date not selected"}
                      </p>
                    </div>

                    <button
                      onClick={() => deleteItinerary(item.id)}
                      className="text-sm font-bold text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                ))}

                {data.itinerary.length === 0 && (
                  <EmptyState text="No activities planned yet. Start creating your itinerary!" />
                )}
              </div>
            </div>
          </div>
        )}

        {/* BUDGET */}
        {activeTab === "budget" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="MANAGE YOUR SPENDING"
              title="My Trip Budget"
              description="Record your travel expenses and keep track of your spending."
            />

            <div className="mt-8 rounded-3xl bg-[#153d32] p-8 text-white">
              <p className="text-sm text-emerald-200">
                Total Recorded Expenses
              </p>
              <h2 className="mt-3 text-5xl font-black">
                ₹{totalExpenses.toLocaleString("en-IN")}
              </h2>
            </div>

            <div className="mt-7 rounded-3xl border bg-[#F8F0E2] p-6">
              <h3 className="text-xl font-bold">Add New Expense</h3>

              <form
                onSubmit={addExpense}
                className="mt-5 grid gap-3 md:grid-cols-[1fr_220px_auto]"
              >
                <input
                  value={expenseName}
                  onChange={(e) => setExpenseName(e.target.value)}
                  placeholder="Expense name (e.g. Hotel)"
                  className="rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <input
                  type="number"
                  min="1"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  placeholder="Amount in ₹"
                  className="rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <button className="rounded-xl bg-[#153d32] px-6 py-3 font-bold text-white">
                  + Add Expense
                </button>
              </form>

              <div className="mt-7 space-y-3">
                {data.expenses.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 rounded-xl bg-slate-50 p-4"
                  >
                    <span className="text-2xl">💳</span>
                    <span className="flex-1 font-semibold">{item.name}</span>
                    <span className="font-bold">
                      ₹{Number(item.amount).toLocaleString("en-IN")}
                    </span>
                    <button
                      onClick={() => deleteExpense(item.id)}
                      className="text-sm font-bold text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                ))}

                {data.expenses.length === 0 && (
                  <EmptyState text="No expenses added yet." />
                )}
              </div>
            </div>
          </div>
        )}

        {/* PERSONAL NOTES */}
        {activeTab === "notes" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="YOUR PERSONAL SPACE"
              title="My Travel Notes"
              description="Save personal reminders, destination ideas and important travel information."
            />

            <div className="mt-8 grid gap-7 lg:grid-cols-[380px_1fr]">
              <form
                onSubmit={saveNote}
                className="h-fit rounded-3xl border bg-[#F8F0E2] p-6 shadow-sm"
              >
                <h3 className="text-xl font-bold">
                  {editingNote !== null ? "Edit Note" : "Create New Note"}
                </h3>

                <input
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title"
                  className="mt-5 w-full rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write your travel information here..."
                  rows={7}
                  className="mt-4 w-full resize-y rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <button className="mt-4 w-full rounded-xl bg-[#153d32] px-5 py-3 font-bold text-white">
                  {editingNote !== null ? "Update Note" : "Save Note"}
                </button>

                {editingNote !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNote(null);
                      setNoteTitle("");
                      setNoteContent("");
                    }}
                    className="mt-3 w-full rounded-xl border px-5 py-3 font-semibold"
                  >
                    Cancel Editing
                  </button>
                )}
              </form>

              <div className="space-y-4">
                {data.notes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-3xl border bg-[#F8F0E2] p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold">{note.title}</h3>
                        <p className="mt-1 text-xs text-slate-400">
                          Created on {note.date}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => editNote(note)}
                          className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => deleteNote(note.id)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                      {note.content}
                    </p>
                  </div>
                ))}

                {data.notes.length === 0 && (
                  <EmptyState text="You haven't saved any personal travel notes yet." />
                )}
              </div>
            </div>
          </div>
        )}

      </section>
      <footer className="border-t border-[#E2D3B9] bg-[#F3E8D5] px-5 py-6 text-center">
  <p className="text-sm font-medium text-[#153D32]">
    Travel Smarter. Explore Better.
  </p>
  <p className="mt-1 text-xs text-slate-600">
    © 2026 Vizitorz Maharashtra Tourism. All rights reserved.
  </p>
</footer>
    </main>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-black text-slate-900 md:text-4xl">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 md:text-base">
        {description}
      </p>
    </div>
  );
}

function StatCard({ icon, title, value, subtitle }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-[#F8F0E2] p-5 shadow-sm">
      <span className="text-3xl">{icon}</span>
      <p className="mt-5 text-sm font-medium text-slate-500">{title}</p>
      <h3 className="mt-1 text-2xl font-black text-slate-900">{value}</h3>
      <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
    </div>
  );
}

function InfoCard({ item }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-[#F8F0E2] p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <span className="text-4xl">{item.icon}</span>
      <h3 className="mt-5 text-xl font-bold">{item.title}</h3>
      <p className="mt-3 text-sm leading-7 text-slate-500">
        {item.description}
      </p>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
      <span className="text-3xl">📌</span>
      <p className="mt-3 text-sm text-slate-500">{text}</p>
    </div>
  );
}