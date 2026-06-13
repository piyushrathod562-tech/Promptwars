import { useState, useEffect } from "react";
import {
  Calendar,
  DollarSign,
  AlertCircle,
  Sparkles,
  Utensils,
  Clock,
  CheckCircle2,
  ListRestart,
  HelpCircle,
  TrendingDown,
  ArrowRight,
  User,
  Activity,
  Coffee,
  Sun,
  Moon,
  ClipboardList,
  Check,
  ShoppingBag,
  ArrowRightLeft
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Definitions matching the spec
interface MealPlan {
  breakfast: string;
  lunch: string;
  dinner: string;
}

interface Substitution {
  original: string;
  alternative: string;
}

interface BudgetFeasibility {
  status: "Within Budget" | "Over Budget" | "Critical" | string;
  estimated_cost: string;
  logic_explanation: string;
}

interface CookingPlan {
  meal_plan: MealPlan;
  grocery_list: string[];
  substitutions: Substitution[];
  budget_feasibility: BudgetFeasibility;
  cooking_todo_list: string[];
}

interface Preset {
  name: string;
  icon: string;
  schedule: string;
  dietaryPreferences: string;
  budget: number;
  tags: string[];
}

const PRESETS: Preset[] = [
  {
    name: "Busy Office Worker",
    icon: "🏃‍♂️",
    schedule: "7:30 AM rushed breakfast (under 5 mins prep needed), 12:30 PM fast lunch at my desk (10 mins prep or cold food), 7:00 PM rewarding dinner (willing to cook 30 mins, tired after a long day)",
    dietaryPreferences: "High protein, gluten-free, no peanuts please",
    budget: 25,
    tags: ["Time-Saving", "Gluten-Free", "High Protein"]
  },
  {
    name: "College Student",
    icon: "🎓",
    schedule: "9:00 AM grab-and-go before morning lectures, 1:00 PM budget-friendly lunch, 6:00 PM simple dinner right before study sessions (needs basic cooking gear like a pan or microwave)",
    dietaryPreferences: "Vegetarian, high calorie, easy pantry ingredients",
    budget: 12,
    tags: ["Budget Strict", "Vegetarian", "Frugal"]
  },
  {
    name: "Fitness Enthusiast",
    icon: "🏋️",
    schedule: "6:30 AM pre-workout booster, 8:00 AM high protein breakfast post-gym, 12:00 PM packed fitness meal, 7:00 PM rich low-carb dinner (under 20 mins cooking)",
    dietaryPreferences: "Keto/Low-carb, Lactose-free, high fiber",
    budget: 40,
    tags: ["Keto", "Dairy-Free", "Premium"]
  },
  {
    name: "Hearty Family Prep",
    icon: "👨‍👩‍👦",
    schedule: "7:00 AM multi-person family breakfast, 12:00 PM lunch wraps for everybody, 6:30 PM slow-cook family sharing meal (about 40 mins total cooking time, kid friendly)",
    dietaryPreferences: "Vegan, nut-free, crowd pleaser",
    budget: 35,
    tags: ["Vegan", "Nut-Free", "Family-Size"]
  }
];

export default function App() {
  // Input states
  const [schedule, setSchedule] = useState("");
  const [dietaryPreferences, setDietaryPreferences] = useState("");
  const [budget, setBudget] = useState(25);
  
  // App states
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<CookingPlan | null>(null);

  // Interaction: Checked lists
  const [checkedGrocery, setCheckedGrocery] = useState<Record<string, boolean>>({});
  const [checkedTodo, setCheckedTodo] = useState<Record<string, boolean>>({});

  // Trigger loading phase texts
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % 4);
      }, 2500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const loadPreset = (preset: Preset) => {
    setSchedule(preset.schedule);
    setDietaryPreferences(preset.dietaryPreferences);
    setBudget(preset.budget);
  };

  const handleGenerate = async () => {
    if (!schedule.trim()) {
      setError("Please outline your daily schedule first to help custom scale the plan.");
      return;
    }

    setLoading(true);
    setError(null);
    setPlan(null);
    setCheckedGrocery({});
    setCheckedTodo({});

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schedule,
          dietaryPreferences,
          budget
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate plan");
      }

      setPlan(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred. Check server setup or network connectivity.");
    } finally {
      setLoading(false);
    }
  };

  // Convert status to styling color mappings
  const getStatusColor = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s.includes("within") || s.includes("green") || s.includes("safe")) {
      return { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-800", pill: "bg-emerald-600" };
    }
    if (s.includes("over") || s.includes("yellow") || s.includes("warn")) {
      return { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-800", pill: "bg-amber-600" };
    }
    return { bg: "bg-rose-50", border: "border-rose-200", text: "text-rose-800", pill: "bg-rose-600" };
  };

  const loadingTexts = [
    "Analyzing your daily schedule constraints...",
    "Designing breakfast, lunch, and dinner recipes tailored for your gaps...",
    "Computing ingredient quantities and strict budget estimations...",
    "Assembling step-by-step chronological cooking timelines..."
  ];

  const toggleGrocery = (item: string) => {
    setCheckedGrocery(prev => ({ ...prev, [item]: !prev[item] }));
  };

  const toggleTodo = (item: string) => {
    setCheckedTodo(prev => ({ ...prev, [item]: !prev[item] }));
  };

  const resetAll = () => {
    setPlan(null);
    setCheckedGrocery({});
    setCheckedTodo({});
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900 selection:bg-emerald-100 selection:text-emerald-900 pb-20">
      
      {/* Premium Minimal Header */}
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-amber-100 shadow-md">
              <Utensils className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-stone-900">
                Culinary Chore Planner
              </h1>
              <p className="text-xs text-stone-500 font-medium">
                Schedules · Diets · Budgets Linked with Chef intelligence
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 self-start sm:self-center">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Gemini 3.5 Core Engine
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Intro */}
        <div className="max-w-3xl mb-10">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl text-stone-900">
            Cooking list styled to your schedule.
          </h2>
          <p className="mt-2 text-base text-stone-600 leading-relaxed">
            Specify when you're busy, target budget caps, or highlight diet requests.
            The AI builds a full custom day map, smart shopping checklist, time-adjusted recipes, and step-by-step cooking steps.
          </p>
        </div>

        {/* Display Alert Screen if API key setup/response errors happen */}
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 rounded-xl border border-rose-200 bg-rose-50 p-4 text-stone-900 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-bold text-rose-900 text-sm">Operation Failed</h3>
                <p className="text-sm mt-1 text-stone-700 font-sans leading-relaxed">
                  {error}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <button 
                    onClick={handleGenerate}
                    className="text-xs font-bold text-rose-900 bg-white hover:bg-rose-100 border border-rose-300 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    Try Re-generating
                  </button>
                  <p className="text-[11px] text-stone-500">
                    Be sure to configure your <span className="font-mono bg-stone-100 px-1 py-0.5 rounded">GEMINI_API_KEY</span> in Settings &gt; Secrets.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: INPUTS FORM & SELECTIONS */}
          <section className="lg:col-span-5 space-y-6">
            
            {/* Presets Grid */}
            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
              <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-3">
                Quick Test Scenarios / Presets
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PRESETS.map((preset, index) => (
                  <button
                    key={index}
                    onClick={() => loadPreset(preset)}
                    className="group text-left p-3.5 rounded-xl border border-stone-200 hover:border-stone-400 hover:bg-stone-50 transition-all duration-200 cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xl" role="img" aria-label="emoji">{preset.icon}</span>
                        <span className="font-display font-medium text-xs text-stone-900 transition-colors group-hover:text-amber-800">
                          {preset.name}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 line-clamp-2 mt-1.5 leading-relaxed">
                        {preset.schedule}
                      </p>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-stone-100 text-stone-600 font-mono font-bold">
                        ${preset.budget} Max
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Input Panel */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-5">
              <h3 className="font-display text-lg font-bold text-stone-900 flex items-center gap-2">
                <Activity className="h-4 w-4 text-emerald-700" />
                Customize Guidelines
              </h3>

              {/* Day schedule block */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-stone-700 tracking-wide uppercase">
                  Describe Your Schedule & Timeline
                </label>
                <div className="relative">
                  <textarea
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    placeholder="E.g., 8:00 AM breakfast, 12 PM lunch in my car, and a lazy 7 PM dinner with 35 mins available."
                    rows={4}
                    className="w-full text-sm font-sans placeholder-stone-400 bg-[#faf9f6] border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-stone-400 transition-all resize-none"
                  />
                  <div className="absolute right-3 bottom-3 text-[10px] text-stone-400 font-mono">
                    {schedule.length} chars
                  </div>
                </div>
                <p className="text-[11px] text-stone-500 leading-normal">
                  Define busy blocks, transit, or prep windows to help scale cooking preparation complexness.
                </p>
              </div>

              {/* Dietary block */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-semibold text-stone-700 tracking-wide uppercase">
                    Dietary Preferences & Allergens
                  </label>
                  <span className="text-[10px] text-stone-400 font-medium">Optional</span>
                </div>
                <input
                  type="text"
                  value={dietaryPreferences}
                  onChange={(e) => setDietaryPreferences(e.target.value)}
                  placeholder="E.g., Vegetarian, nut allergy, lactose-free"
                  className="w-full text-sm font-sans placeholder-stone-400 bg-[#faf9f6] border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-stone-400 transition-all"
                />
                
                {/* Popular Tags Fast Select */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {["Gluten-Free", "Vegetarian", "Vegan", "Dairy-Free", "Nut-Free", "High-Protein", "Keto"].map((tag) => {
                    const isSelected = dietaryPreferences.toLowerCase().includes(tag.toLowerCase());
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setDietaryPreferences(prev => 
                              prev.replace(new RegExp(`${tag},?\\s*|\\s*,?\\s*${tag}`, "gi"), "").trim()
                            );
                          } else {
                            setDietaryPreferences(prev => prev ? `${prev}, ${tag}` : tag);
                          }
                        }}
                        className={`text-[10px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-amber-100 border-amber-300 text-amber-800 font-semibold"
                            : "bg-stone-50 border-stone-200 hover:border-stone-300 text-stone-600"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cooking Budget Slide Block */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-semibold text-stone-700 tracking-wide uppercase">
                    Daily Grocery Budget
                  </label>
                  <div className="font-mono text-sm font-bold text-amber-900 bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-100">
                    ${budget} Limit
                  </div>
                </div>
                
                <input
                  type="range"
                  min={5}
                  max={120}
                  step={1}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-500"
                />
                <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                  <span>$5 Frugal</span>
                  <span>$60 Standard</span>
                  <span>$120 Premium</span>
                </div>
              </div>

              {/* Action trigger button */}
              <div className="pt-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleGenerate}
                  className="w-full relative overflow-hidden group bg-stone-900 text-amber-50 hover:bg-stone-800 py-3.5 px-6 rounded-xl font-display font-bold text-sm tracking-wide transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-amber-100" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>Compiling Culinary AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4.5 w-4.5 text-amber-300 animate-bounce" />
                      <span>Compute Structured To-Do Plan</span>
                    </>
                  )}
                </button>
              </div>

              {/* Reset state helper */}
              {plan && (
                <button
                  onClick={resetAll}
                  className="w-full bg-stone-50 hover:bg-stone-100 text-stone-500 font-medium py-2 rounded-lg text-xs tracking-wider uppercase border border-stone-200 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <ListRestart className="h-3.5 w-3.5" />
                  Discard Content & Start New
                </button>
              )}
            </div>
          </section>

          {/* RIGHT: LOADING STATES OR RECIPE DASHBOARD */}
          <section className="lg:col-span-7">
            
            <AnimatePresence mode="wait">
              
              {/* If loading is true, show majestic cooking stage step loaders */}
              {loading && (
                <motion.div
                  key="loading-box"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm flex flex-col items-center justify-center min-h-[460px] text-center"
                >
                  <div className="relative mb-6">
                    <div className="h-16 w-16 rounded-full border-4 border-amber-100 border-t-amber-600 animate-spin" />
                    <Utensils className="h-6 w-6 text-amber-800 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                  </div>

                  <h3 className="font-display font-bold text-lg text-stone-900">
                    Executing AI Meal Planner Core
                  </h3>
                  
                  {/* Staggered progress display */}
                  <div className="mt-8 max-w-sm w-full bg-stone-50 border border-stone-200 rounded-xl p-4 text-left">
                    <div className="space-y-3.5">
                      {[0, 1, 2, 3].map((stepIdx) => {
                        const isDone = loadingStep > stepIdx;
                        const isCurrent = loadingStep === stepIdx;
                        return (
                          <div 
                            key={stepIdx} 
                            className={`flex items-center gap-3 text-xs transition-opacity duration-300 ${isCurrent ? "opacity-100" : isDone ? "opacity-60" : "opacity-30"}`}
                          >
                            <div className="shrink-0">
                              {isDone ? (
                                <div className="h-4.5 w-4.5 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-[10px]">
                                  <Check className="h-3 w-3" />
                                </div>
                              ) : isCurrent ? (
                                <div className="h-4.5 w-4.5 rounded-full border-2 border-amber-600 animate-pulse bg-amber-50" />
                              ) : (
                                <div className="h-4.5 w-4.5 rounded-full border border-stone-300 bg-white" />
                              )}
                            </div>
                            <span className={`font-medium ${isCurrent ? "text-stone-950 font-semibold" : "text-stone-600"}`}>
                              {loadingTexts[stepIdx]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  
                  <p className="text-xs text-stone-400 font-medium mt-6 uppercase tracking-widest animate-pulse">
                    Parsing schedule parameters...
                  </p>
                </motion.div>
              )}

              {/* If static empty prompt state is active */}
              {!loading && !plan && (
                <motion.div
                  key="empty-box"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-stone-100/30 rounded-2xl border-2 border-dashed border-stone-200 p-8 shadow-inner flex flex-col items-center justify-center min-h-[460px] text-center"
                >
                  <div className="h-14 w-14 rounded-full bg-stone-200/50 flex items-center justify-center text-stone-400 mb-4 text-xl">
                    🍳
                  </div>
                  <h3 className="font-display font-bold text-stone-800 text-base">
                    Waiting for Daily Parameters
                  </h3>
                  <p className="text-stone-500 text-xs max-w-sm mt-1 mb-6 leading-relaxed">
                    Set your schedule timeline, dietary targets, and raw budget limits above or select one of the quick test scenarios to pre-fill instantly.
                  </p>
                  
                  {/* Quick helpful hints */}
                  <div className="max-w-md bg-white border border-stone-200 rounded-xl p-4.5 text-left grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded uppercase font-mono border border-amber-100">
                        1. Schedule Sync
                      </span>
                      <p className="text-[11px] text-stone-500 leading-normal">
                        AI lowers recipe prep times strictly fitting your busy slots and commute times.
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded uppercase font-mono border border-emerald-100">
                        2. Grocery Scaling
                      </span>
                      <p className="text-[11px] text-stone-500 leading-normal">
                        Outputs quantities and simple substitutes protecting your allergies.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Actual structured data dashboard rendering */}
              {plan && (
                <motion.div
                  key="dashboard-box"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  
                  {/* Budget feasibility banner card */}
                  {(() => {
                    const colors = getStatusColor(plan.budget_feasibility.status);
                    return (
                      <div className={`p-5 rounded-2xl border ${colors.border} ${colors.bg} shadow-sm`}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className={`h-10 w-10 shrink-0 rounded-xl ${colors.pill} text-white flex items-center justify-center font-display font-extrabold text-base shadow-sm`}>
                              $
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className={`text-xs font-mono font-bold uppercase tracking-wider ${colors.text}`}>
                                  Budget Feasibility status
                                </span>
                                <span className={`text-[10px] px-2 py-0.5 font-bold rounded-full text-white ${colors.pill}`}>
                                  {plan.budget_feasibility.status}
                                </span>
                              </div>
                              <h3 className="font-display font-extrabold text-2xl text-stone-900 mt-0.5 flex items-baseline gap-1.5">
                                {plan.budget_feasibility.estimated_cost}
                                <span className="text-xs font-normal text-stone-500 font-sans">
                                  Estimated Grocery Cost (vs ${budget} Limit)
                                </span>
                              </h3>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 border-t border-stone-200/50 pt-3 text-xs leading-relaxed text-stone-600">
                          <span className="font-bold text-stone-800">Logic Breakdown: </span>
                          {plan.budget_feasibility.logic_explanation}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Meal Plan (Breakfast, Lunch, Dinner cards) */}
                  <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                    <h3 className="font-display text-base font-bold text-stone-900 mb-4 flex items-center gap-2">
                      <Utensils className="h-4 w-4 text-emerald-800" />
                      Day Meal Plan Map
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Breakfast card */}
                      <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 hover:border-stone-300 transition-colors flex flex-col justify-between h-full">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 uppercase font-mono flex items-center gap-1">
                              <Coffee className="h-3 w-3" />
                              Breakfast
                            </span>
                          </div>
                          <p className="text-xs text-stone-700 leading-relaxed font-sans">
                            {plan.meal_plan.breakfast}
                          </p>
                        </div>
                      </div>

                      {/* Lunch card */}
                      <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 hover:border-stone-300 transition-colors flex flex-col justify-between h-full">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 uppercase font-mono flex items-center gap-1">
                              <Sun className="h-3 w-3" />
                              Lunch
                            </span>
                          </div>
                          <p className="text-xs text-stone-700 leading-relaxed font-sans">
                            {plan.meal_plan.lunch}
                          </p>
                        </div>
                      </div>

                      {/* Dinner card */}
                      <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 hover:border-stone-300 transition-colors flex flex-col justify-between h-full">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-bold text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 uppercase font-mono flex items-center gap-1">
                              <Moon className="h-3 w-3" />
                              Dinner
                            </span>
                          </div>
                          <p className="text-xs text-stone-700 leading-relaxed font-sans">
                            {plan.meal_plan.dinner}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Two Column Grid for Chores and Grocery shopping */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Cooking Chore List Timeline */}
                    <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-display text-base font-bold text-stone-900 flex items-center gap-2">
                          <ClipboardList className="h-4 w-4 text-emerald-800" />
                          Cooking To-Do List
                        </h3>
                        <span className="text-[10px] px-2 py-0.5 font-bold font-mono bg-stone-100 text-stone-600 rounded">
                          {plan.cooking_todo_list.length} tasks
                        </span>
                      </div>

                      <div className="space-y-3">
                        {plan.cooking_todo_list.map((task, index) => {
                          const isChecked = !!checkedTodo[task];
                          return (
                            <div
                              key={index}
                              onClick={() => toggleTodo(task)}
                              className={`group cursor-pointer flex items-start gap-3 p-3 rounded-xl border transition-all ${
                                isChecked
                                  ? "bg-stone-50 border-stone-200/60 opacity-60"
                                  : "bg-white border-stone-200 hover:border-stone-300"
                              }`}
                            >
                              <div className="shrink-0 mt-0.5">
                                {isChecked ? (
                                  <div className="h-4.5 w-4.5 rounded bg-amber-800 text-white flex items-center justify-center font-bold text-[10px]">
                                    <Check className="h-3 w-3 text-amber-50" strokeWidth={3} />
                                  </div>
                                ) : (
                                  <div className="h-4.5 w-4.5 rounded border border-stone-300 bg-white group-hover:border-stone-400 transition-colors" />
                                )}
                              </div>
                              <div className="flex-1">
                                <span className="font-mono text-[9px] font-bold text-stone-400 block tracking-widest uppercase">
                                  Step {index + 1}
                                </span>
                                <p className={`text-xs mt-0.5 font-sans leading-relaxed text-stone-800 ${isChecked ? "line-through text-stone-400" : ""}`}>
                                  {task}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Actionable Grocery List Checklist */}
                    <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-display text-base font-bold text-stone-900 flex items-center gap-2">
                            <ShoppingBag className="h-4 w-4 text-emerald-850" />
                            Actionable Grocery List
                          </h3>
                          <span className="text-[10px] px-2 py-0.5 font-bold font-mono bg-stone-100 text-stone-600 rounded">
                            {plan.grocery_list.length} Items
                          </span>
                        </div>

                        <div className="space-y-2">
                          {plan.grocery_list.map((item, index) => {
                            const isChecked = !!checkedGrocery[item];
                            return (
                              <div
                                key={index}
                                onClick={() => toggleGrocery(item)}
                                className={`group cursor-pointer flex items-center justify-between p-3 rounded-xl border transition-all ${
                                  isChecked
                                    ? "bg-stone-50 border-stone-200/65 opacity-50"
                                    : "bg-white border-stone-200 hover:border-stone-300"
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="shrink-0">
                                    {isChecked ? (
                                      <div className="h-4.5 w-4.5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px]">
                                        <Check className="h-3 w-3 text-emerald-50" strokeWidth={3} />
                                      </div>
                                    ) : (
                                      <div className="h-4.5 w-4.5 rounded-full border border-stone-300 bg-white group-hover:border-stone-400 transition-colors" />
                                    )}
                                  </div>
                                  <p className={`text-xs font-sans font-medium text-stone-800 ${isChecked ? "line-through text-stone-400" : ""}`}>
                                    {item}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Substitutions Section nested below grocery on desktop, making it fit beautifully */}
                      <div className="mt-6 pt-5 border-t border-stone-200 space-y-3">
                        <h4 className="font-display text-xs font-bold text-stone-700 tracking-wide uppercase flex items-center gap-1.5">
                          <ArrowRightLeft className="h-3.5 w-3.5 text-stone-500" />
                          Recommended Swaps / Alternatives
                        </h4>
                        
                        {plan.substitutions.length > 0 ? (
                          <div className="space-y-2">
                            {plan.substitutions.map((sub, sIdx) => (
                              <div key={sIdx} className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 text-[11px] leading-relaxed">
                                <div className="flex items-center gap-1">
                                  <span className="font-bold text-stone-400 line-through shrink-0">{sub.original}</span>
                                  <ArrowRight className="h-3 w-3 text-stone-400 shrink-0" />
                                  <span className="font-bold text-amber-900">{sub.alternative}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[10px] text-stone-400 italic">
                            No special swaps or allergen substitutes needed for this plan.
                          </p>
                        )}
                      </div>

                    </div>

                  </div>

                </motion.div>
              )}

            </AnimatePresence>

          </section>

        </div>

      </main>

    </div>
  );
}
