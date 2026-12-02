import { useState, useEffect, useRef, useMemo, createContext, useContext, Component } from "react";
import { localAnalysis } from "./localInsights.js";
import { PieChart, Pie, Cell, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from "recharts";

// ═══════════════════════════════════════════════════════════════════════════
// THEME — Light / Dark
// ═══════════════════════════════════════════════════════════════════════════
const THEMES = {
  dark: {
    bg: "#050816",
    bgSoft: "#0A0F24",
    emerald: "#10B981",
    neon: "#22C55E",
    gold: "#D4AF37",
    ice: "#F8FAFC",
    muted: "#7C8AA0",
    glass: "rgba(255,255,255,0.04)",
    glassBorder: "rgba(255,255,255,0.08)",
    glassStrong: "rgba(255,255,255,0.03)",
    glow: "rgba(34,197,94,0.25)",
    danger: "#EF4444",
    navBg: "rgba(5,8,22,0.7)",
    inputBg: "rgba(255,255,255,0.03)",
    name: "dark",
  },
  light: {
    bg: "#F1F5F4",
    bgSoft: "#E2E8E6",
    emerald: "#0D7A56",
    neon: "#15803D",
    gold: "#92400E",
    ice: "#0F172A",
    muted: "#5B6B7A",
    glass: "rgba(255,255,255,0.65)",
    glassBorder: "rgba(15,23,42,0.10)",
    glassStrong: "rgba(15,23,42,0.04)",
    glow: "rgba(22,163,74,0.18)",
    danger: "#DC2626",
    navBg: "rgba(241,245,244,0.75)",
    inputBg: "rgba(255,255,255,0.9)",
    name: "light",
  },
};

const ThemeContext = createContext(THEMES.dark);
const useTheme = () => useContext(ThemeContext);
const ThemeSetterContext = createContext({ setThemeName: () => {} });

// ═══════════════════════════════════════════════════════════════════════════
// ERROR BOUNDARY — prevents a render error from permanently blanking the app
// (e.g. if a future edit introduces a theme-dependent crash, the user gets
// a recovery screen instead of a stuck blank page that survives toggling
// theme/language back).
// ═══════════════════════════════════════════════════════════════════════════
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("Life Value OS crashed:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
          flexDirection: "column", gap: 16, background: "#0F172A", color: "#F8FAFC",
          fontFamily: "system-ui, sans-serif", padding: 24, textAlign: "center"
        }}>
          <div style={{ fontSize: 40 }}>⚠️</div>
          <div style={{ fontSize: 16, maxWidth: 420, lineHeight: 1.6 }}>
            Algo deu errado ao renderizar a página. / Something went wrong rendering the page.
          </div>
          <button
            onClick={() => this.setState({ hasError: false })}
            style={{
              background: "#10B981", border: "none", borderRadius: 10,
              padding: "12px 24px", color: "#fff", fontWeight: 700,
              cursor: "pointer", fontSize: 14
            }}
          >
            Tentar novamente / Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// I18N — PT / EN / ES
// ═══════════════════════════════════════════════════════════════════════════
const LANGS = {
  pt: { flag: "🇧🇷", label: "PT", locale: "pt-BR", currency: "BRL", currencySymbol: "R$" },
  en: { flag: "🇺🇸", label: "EN", locale: "en-US", currency: "USD", currencySymbol: "$" },
  es: { flag: "🇪🇸", label: "ES", locale: "es-ES", currency: "EUR", currencySymbol: "€" },
};

const DICT = {
  pt: {
    appName1: "Life", appName2: "Value", appName3: "OS",
    tagline: "LIFE VALUE OS",
    heroTitle: "Descubra quanto da sua vida\ncusta aquilo que você deseja.",
    heroSubtitle: "Transforme preços em horas, dias, meses e liberdade financeira.",
    navCalculator: "Calculadora", navReality: "Choque Real", navInvest: "Investir",
    navTimeline: "Linha do Tempo", navCompare: "Comparar", navDream: "Sonhos",
    navCouple: "Casal", navFreedom: "Liberdade", navProgress: "Progresso",
    yourData: "Seus Dados", monthlySalary: "Salário Mensal", hoursPerDay: "Horas por Dia", daysPerMonth: "Dias por Mês",
    theProduct: "O Produto", productName: "Nome do Produto", price: "Preço",
    calculateBtn: "Calcular o Custo Real",
    perHour: "Por Hora", perMinute: "Por Minuto",
    daysOfWork: "Dias de Trabalho", days: "dias", salaryImpact: "Impacto no Salário", monthsNeeded: "Meses Necessários", months: "meses",
    lifeVisualization: "Visualização do Tempo de Vida", monthlySalaryLabel: "Salário mensal",
    thisProductCosts: "ESTE PRODUTO CUSTA",
    hoursOfLife: "horas da sua vida", minutes: "minutos", workDays: "dias úteis", productiveMonths: "meses produtivos",
    aiAssistant: "Assistente IA", analyzeThisPurchase: "Analisar esta compra", analyzing: "Analisando sua situação financeira...",
    aiError: "Não foi possível analisar agora. Verifique sua conexão e tente novamente.",
    aiAnalyzeReality: "O que cortar primeiro?", aiAnalyzeInvest: "Esse plano é realista?",
    aiAnalyzeTimeline: "O que isso significa pra mim?", aiAnalyzeCompare: "Qual vale mais a pena?",
    aiAnalyzeDream: "Por onde começar?", aiAnalyzeCouple: "Como dividir isso?",
    aiAnalyzeFreedom: "Esse ritmo é suficiente?",
    aiSourceAI: "Análise com IA", aiSourceLocal: "Análise automática",
    calcInvalid: "Confira os dados: salário e preço maiores que zero, até 24 horas por dia e até 31 dias por mês.",
    newProductDefault: "Novo produto", itemNameAria: "Nome do item", itemPriceAria: "Preço do item",
    language: "Idioma", switchToLight: "Mudar para modo claro", switchToDark: "Mudar para modo escuro",
    howToSave: "Como economizar: ",
    realityShockTitle: "Choque de Realidade", realityShockDesc: "Selecione seus gastos recorrentes e veja a projeção real ao longo dos anos.",
    tapToActivate: "toque para ativar", perMonthShort: "/mês",
    revealShock: "Revelar o Choque", recalculate: "Recalcular",
    biggestExpense: "Seu maior gasto", representsIn10Years: "representa", in10years: "em 10 anos.",
    perMonth: "Por mês", perYear: "Por ano", in5Years: "Em 5 anos", in10Years: "Em 10 anos",
    addExpense: "+ Adicionar gasto", addExpenseNamePlaceholder: "Ex: Academia", addExpenseValuePlaceholder: "R$ 100", removeExpense: "Remover gasto",
    investTitle: "E se você investisse?", investDesc: "Em vez de gastar, e se esse dinheiro fosse investido com juros compostos?",
    monthlyContribution: "Aporte mensal", estimatedAnnualRate: "Taxa anual estimada",
    investedValue: "Valor investido", totalContributed: "Total aportado", year: "Ano",
    timelineTitle: "Linha do Tempo da Vida", timelineDesc: "Sua vida produtiva vai dos 18 aos 65 anos. Veja onde essa compra se encaixa.",
    currentAge: "Sua idade atual", years18: "18 anos", years65: "65 anos",
    thisOccupies: "Este", occupiesLifeTime: "ocupa", ofYourProductiveLife: "da sua vida produtiva.",
    monthSingular: "mês", monthsPlural: "meses",
    calculateProductFirst: "Calcule um produto na aba Calculadora para ver o destaque na linha do tempo.",
    compareTitle: "Comparar Produtos", compareDesc: "Configure seu salário na Calculadora primeiro",
    addProduct: "+ Adicionar produto",
    dreamTitle: "Modo Sonho", dreamDesc: "Some seus objetivos e veja o custo total em tempo de vida",
    sharedGoals: "Objetivos Compartilhados", totalDreamCost: "CUSTO TOTAL DOS SEUS SONHOS",
    addGoalPlaceholder: "Ex: Viagem para Europa", addPricePlaceholder: "R$ 50000",
    addDream: "+ Adicionar sonho", removeDream: "Remover sonho",
    addGoalButton: "+ Adicionar objetivo",
    coupleTitle: "Modo Casal", coupleDesc: "Duas rendas, um time, objetivos em comum",
    defaultGoalHome: "Casa própria", defaultGoalTrip: "Viagem juntos",
    prefilledFromCalculator: "Preenchido com o valor da Calculadora — edite se necessário.",
    coupleIntro: "Combine duas rendas, divida objetivos e veja o poder do time de vocês.",
    you: "Você", partner: "Parceiro(a)", name: "Nome",
    combinedIncome: "RENDA COMBINADA DO CASAL", together: "juntos",
    addGoalShared: "Ex: Casamento",
    freedomTitle: "Liberdade Financeira", freedomDesc: "Quanto falta, e quando você chega lá",
    freedomIntro: "Baseado na regra dos 4%: quanto patrimônio você precisa para viver de renda passiva.",
    freedomNeedsExpenses: "Informe seus gastos mensais para calcular sua meta de liberdade financeira.",
    monthlyExpenses: "Gastos mensais", currentWealth: "Patrimônio atual", monthlyInvestment: "Investimento mensal",
    requiredWealth: "PATRIMÔNIO NECESSÁRIO", missingAmount: "FALTA ACUMULAR", estimatedTime: "TEMPO ESTIMADO",
    progressToFreedom: "Progresso até a liberdade", wealthEvolution: "EVOLUÇÃO PATRIMONIAL PROJETADA",
    wealth: "Patrimônio", freedomGoal: "Meta de liberdade",
    progressTitle: "Seu Progresso", progressDesc: "Continue explorando para subir de nível",
    yourProgress: "Seu Progresso", currentLevel: "NÍVEL ATUAL", maxLevelReached: "nível máximo atingido!",
    missingXp: "faltam", xpFor: "XP para",
    recentActivity: "ATIVIDADE RECENTE",
    levelBronze: "Consciente Financeiro", levelSilver: "Planejador", levelGold: "Estrategista", levelDiamond: "Mestre da Liberdade Financeira",
    actionExplored: "Explorou", actionCalculated: "Calculou:",
    footer: "Transformando tempo de vida em dinheiro",
    verdictHealthy: "Compra saudável", verdictPlanning: "Exige planejamento", verdictHighImpact: "Alto impacto financeiro",
  },
  en: {
    appName1: "Life", appName2: "Value", appName3: "OS",
    tagline: "LIFE VALUE OS",
    heroTitle: "Discover how much of your life\nthat thing you want really costs.",
    heroSubtitle: "Turn prices into hours, days, months, and financial freedom.",
    navCalculator: "Calculator", navReality: "Reality Check", navInvest: "Invest",
    navTimeline: "Timeline", navCompare: "Compare", navDream: "Dreams",
    navCouple: "Couple", navFreedom: "Freedom", navProgress: "Progress",
    yourData: "Your Data", monthlySalary: "Monthly Salary", hoursPerDay: "Hours per Day", daysPerMonth: "Days per Month",
    theProduct: "The Product", productName: "Product Name", price: "Price",
    calculateBtn: "Calculate the Real Cost",
    perHour: "Per Hour", perMinute: "Per Minute",
    daysOfWork: "Days of Work", days: "days", salaryImpact: "Salary Impact", monthsNeeded: "Months Needed", months: "months",
    lifeVisualization: "Life Time Visualization", monthlySalaryLabel: "Monthly salary",
    thisProductCosts: "THIS PRODUCT COSTS",
    hoursOfLife: "hours of your life", minutes: "minutes", workDays: "work days", productiveMonths: "productive months",
    aiAssistant: "AI Assistant", analyzeThisPurchase: "Analyze this purchase", analyzing: "Analyzing your financial situation...",
    aiError: "Couldn't analyze right now. Check your connection and try again.",
    aiAnalyzeReality: "What to cut first?", aiAnalyzeInvest: "Is this plan realistic?",
    aiAnalyzeTimeline: "What does this mean for me?", aiAnalyzeCompare: "Which is the better deal?",
    aiAnalyzeDream: "Where should I start?", aiAnalyzeCouple: "How should we split this?",
    aiAnalyzeFreedom: "Is this pace enough?",
    aiSourceAI: "AI analysis", aiSourceLocal: "Automatic analysis",
    calcInvalid: "Check your inputs: salary and price above zero, up to 24 hours a day and up to 31 days a month.",
    newProductDefault: "New product", itemNameAria: "Item name", itemPriceAria: "Item price",
    language: "Language", switchToLight: "Switch to light mode", switchToDark: "Switch to dark mode",
    howToSave: "How to save: ",
    realityShockTitle: "Reality Check", realityShockDesc: "Select your recurring expenses and see the real projection over the years.",
    tapToActivate: "tap to activate", perMonthShort: "/mo",
    revealShock: "Reveal the Shock", recalculate: "Recalculate",
    biggestExpense: "Your biggest expense", representsIn10Years: "represents", in10years: "over 10 years.",
    perMonth: "Per month", perYear: "Per year", in5Years: "In 5 years", in10Years: "In 10 years",
    addExpense: "+ Add expense", addExpenseNamePlaceholder: "E.g.: Gym", addExpenseValuePlaceholder: "$20", removeExpense: "Remove expense",
    investTitle: "What if you invested?", investDesc: "Instead of spending, what if this money were invested with compound interest?",
    monthlyContribution: "Monthly contribution", estimatedAnnualRate: "Estimated annual rate",
    investedValue: "Invested value", totalContributed: "Total contributed", year: "Year",
    timelineTitle: "Life Timeline", timelineDesc: "Your productive life runs from age 18 to 65. See where this purchase fits in.",
    currentAge: "Your current age", years18: "18 years", years65: "65 years",
    thisOccupies: "This", occupiesLifeTime: "takes up", ofYourProductiveLife: "of your productive life.",
    monthSingular: "month", monthsPlural: "months",
    calculateProductFirst: "Calculate a product in the Calculator tab to see the highlight on the timeline.",
    compareTitle: "Compare Products", compareDesc: "Set your salary in the Calculator first",
    addProduct: "+ Add product",
    dreamTitle: "Dream Mode", dreamDesc: "Add up your goals and see the total cost in life time",
    sharedGoals: "Shared Goals", totalDreamCost: "TOTAL COST OF YOUR DREAMS",
    addGoalPlaceholder: "E.g.: Trip to Europe", addPricePlaceholder: "$10000",
    addDream: "+ Add dream", removeDream: "Remove dream",
    addGoalButton: "+ Add goal",
    coupleTitle: "Couple Mode", coupleDesc: "Two incomes, one team, shared goals",
    defaultGoalHome: "Own home", defaultGoalTrip: "Trip together",
    prefilledFromCalculator: "Prefilled from the Calculator — edit if needed.",
    coupleIntro: "Combine two incomes, split goals, and see the power of your team.",
    you: "You", partner: "Partner", name: "Name",
    combinedIncome: "COMBINED COUPLE INCOME", together: "together",
    addGoalShared: "E.g.: Wedding",
    freedomTitle: "Financial Freedom", freedomDesc: "How much is left, and when you'll get there",
    freedomIntro: "Based on the 4% rule: how much wealth you need to live on passive income.",
    freedomNeedsExpenses: "Enter your monthly expenses to calculate your financial freedom goal.",
    monthlyExpenses: "Monthly expenses", currentWealth: "Current wealth", monthlyInvestment: "Monthly investment",
    requiredWealth: "REQUIRED WEALTH", missingAmount: "STILL NEEDED", estimatedTime: "ESTIMATED TIME",
    progressToFreedom: "Progress to freedom", wealthEvolution: "PROJECTED WEALTH EVOLUTION",
    wealth: "Wealth", freedomGoal: "Freedom goal",
    progressTitle: "Your Progress", progressDesc: "Keep exploring to level up",
    yourProgress: "Your Progress", currentLevel: "CURRENT LEVEL", maxLevelReached: "max level reached!",
    missingXp: "need", xpFor: "XP for",
    recentActivity: "RECENT ACTIVITY",
    levelBronze: "Financially Aware", levelSilver: "Planner", levelGold: "Strategist", levelDiamond: "Master of Financial Freedom",
    actionExplored: "Explored", actionCalculated: "Calculated:",
    footer: "Turning your lifetime into money",
    verdictHealthy: "Healthy purchase", verdictPlanning: "Needs planning", verdictHighImpact: "High financial impact",
  },
  es: {
    appName1: "Life", appName2: "Value", appName3: "OS",
    tagline: "LIFE VALUE OS",
    heroTitle: "Descubre cuánto de tu vida\ncuesta eso que quieres comprar.",
    heroSubtitle: "Convierte precios en horas, días, meses y libertad financiera.",
    navCalculator: "Calculadora", navReality: "Choque Real", navInvest: "Invertir",
    navTimeline: "Línea de Tiempo", navCompare: "Comparar", navDream: "Sueños",
    navCouple: "Pareja", navFreedom: "Libertad", navProgress: "Progreso",
    yourData: "Tus Datos", monthlySalary: "Salario Mensual", hoursPerDay: "Horas por Día", daysPerMonth: "Días por Mes",
    theProduct: "El Producto", productName: "Nombre del Producto", price: "Precio",
    calculateBtn: "Calcular el Costo Real",
    perHour: "Por Hora", perMinute: "Por Minuto",
    daysOfWork: "Días de Trabajo", days: "días", salaryImpact: "Impacto en el Salario", monthsNeeded: "Meses Necesarios", months: "meses",
    lifeVisualization: "Visualización del Tiempo de Vida", monthlySalaryLabel: "Salario mensual",
    thisProductCosts: "ESTE PRODUCTO CUESTA",
    hoursOfLife: "horas de tu vida", minutes: "minutos", workDays: "días laborales", productiveMonths: "meses productivos",
    aiAssistant: "Asistente IA", analyzeThisPurchase: "Analizar esta compra", analyzing: "Analizando tu situación financiera...",
    aiError: "No se pudo analizar ahora. Verifica tu conexión e intenta de nuevo.",
    aiAnalyzeReality: "¿Qué recortar primero?", aiAnalyzeInvest: "¿Este plan es realista?",
    aiAnalyzeTimeline: "¿Qué significa esto para mí?", aiAnalyzeCompare: "¿Cuál vale más la pena?",
    aiAnalyzeDream: "¿Por dónde empezar?", aiAnalyzeCouple: "¿Cómo dividir esto?",
    aiAnalyzeFreedom: "¿Este ritmo es suficiente?",
    aiSourceAI: "Análisis con IA", aiSourceLocal: "Análisis automático",
    calcInvalid: "Revisa los datos: salario y precio mayores que cero, hasta 24 horas al día y hasta 31 días al mes.",
    newProductDefault: "Nuevo producto", itemNameAria: "Nombre del artículo", itemPriceAria: "Precio del artículo",
    language: "Idioma", switchToLight: "Cambiar a modo claro", switchToDark: "Cambiar a modo oscuro",
    howToSave: "Cómo ahorrar: ",
    realityShockTitle: "Choque de Realidad", realityShockDesc: "Selecciona tus gastos recurrentes y mira la proyección real a lo largo de los años.",
    tapToActivate: "toca para activar", perMonthShort: "/mes",
    revealShock: "Revelar el Choque", recalculate: "Recalcular",
    biggestExpense: "Tu mayor gasto", representsIn10Years: "representa", in10years: "en 10 años.",
    perMonth: "Por mes", perYear: "Por año", in5Years: "En 5 años", in10Years: "En 10 años",
    addExpense: "+ Agregar gasto", addExpenseNamePlaceholder: "Ej: Gimnasio", addExpenseValuePlaceholder: "€20", removeExpense: "Eliminar gasto",
    investTitle: "¿Y si invirtieras?", investDesc: "En lugar de gastar, ¿y si ese dinero se invirtiera con interés compuesto?",
    monthlyContribution: "Aporte mensual", estimatedAnnualRate: "Tasa anual estimada",
    investedValue: "Valor invertido", totalContributed: "Total aportado", year: "Año",
    timelineTitle: "Línea de Tiempo de la Vida", timelineDesc: "Tu vida productiva va de los 18 a los 65 años. Mira dónde se ubica esta compra.",
    currentAge: "Tu edad actual", years18: "18 años", years65: "65 años",
    thisOccupies: "Este", occupiesLifeTime: "ocupa", ofYourProductiveLife: "de tu vida productiva.",
    monthSingular: "mes", monthsPlural: "meses",
    calculateProductFirst: "Calcula un producto en la pestaña Calculadora para ver el destaque en la línea de tiempo.",
    compareTitle: "Comparar Productos", compareDesc: "Configura tu salario en la Calculadora primero",
    addProduct: "+ Añadir producto",
    dreamTitle: "Modo Sueño", dreamDesc: "Suma tus objetivos y mira el costo total en tiempo de vida",
    sharedGoals: "Objetivos Compartidos", totalDreamCost: "COSTO TOTAL DE TUS SUEÑOS",
    addGoalPlaceholder: "Ej: Viaje a Europa", addPricePlaceholder: "€10000",
    addDream: "+ Agregar sueño", removeDream: "Eliminar sueño",
    addGoalButton: "+ Agregar objetivo",
    coupleTitle: "Modo Pareja", coupleDesc: "Dos ingresos, un equipo, objetivos en común",
    defaultGoalHome: "Casa propia", defaultGoalTrip: "Viaje juntos",
    prefilledFromCalculator: "Prellenado con el valor de la Calculadora — edita si lo necesitas.",
    coupleIntro: "Combina dos ingresos, divide objetivos y mira el poder de su equipo.",
    you: "Tú", partner: "Pareja", name: "Nombre",
    combinedIncome: "INGRESO COMBINADO DE LA PAREJA", together: "juntos",
    addGoalShared: "Ej: Boda",
    freedomTitle: "Libertad Financiera", freedomDesc: "Cuánto falta, y cuándo llegarás",
    freedomIntro: "Basado en la regla del 4%: cuánto patrimonio necesitas para vivir de renta pasiva.",
    freedomNeedsExpenses: "Ingresa tus gastos mensuales para calcular tu meta de libertad financiera.",
    monthlyExpenses: "Gastos mensuales", currentWealth: "Patrimonio actual", monthlyInvestment: "Inversión mensual",
    requiredWealth: "PATRIMONIO NECESARIO", missingAmount: "FALTA ACUMULAR", estimatedTime: "TIEMPO ESTIMADO",
    progressToFreedom: "Progreso hacia la libertad", wealthEvolution: "EVOLUCIÓN PATRIMONIAL PROYECTADA",
    wealth: "Patrimonio", freedomGoal: "Meta de libertad",
    progressTitle: "Tu Progreso", progressDesc: "Sigue explorando para subir de nivel",
    yourProgress: "Tu Progreso", currentLevel: "NIVEL ACTUAL", maxLevelReached: "¡nivel máximo alcanzado!",
    missingXp: "faltan", xpFor: "XP para",
    recentActivity: "ACTIVIDAD RECIENTE",
    levelBronze: "Consciente Financiero", levelSilver: "Planificador", levelGold: "Estratega", levelDiamond: "Maestro de la Libertad Financiera",
    actionExplored: "Exploró", actionCalculated: "Calculó:",
    footer: "Transformando tu tiempo de vida en dinero",
    verdictHealthy: "Compra saludable", verdictPlanning: "Requiere planificación", verdictHighImpact: "Alto impacto financiero",
  },
};

const LangContext = createContext({ lang: "pt", t: DICT.pt, langInfo: LANGS.pt });
const useLang = () => useContext(LangContext);
const LangSetterContext = createContext({ setLang: () => {} });

// ═══════════════════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════════════════
function useFmt() {
  const { langInfo } = useLang();
  const fmt = (n) => new Intl.NumberFormat(langInfo.locale, { style: "currency", currency: langInfo.currency, maximumFractionDigits: 0 }).format(n || 0);
  const fmtNum = (n, dec = 1) => Number(n || 0).toLocaleString(langInfo.locale, { maximumFractionDigits: dec });
  return { fmt, fmtNum };
}

function useCountUp(target, duration = 1200) {
  const [val, setVal] = useState(0);
  const raf = useRef(null);
  useEffect(() => {
    if (!target) { setVal(0); return; }
    const start = performance.now();
    const animate = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(target * ease);
      if (p < 1) raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);
  return val;
}
// ─── Glass Card primitive ────────────────────────────────────────────────────
function Glass({ children, style, glow = false, ...rest }) {
  const C = useTheme();
  return (
    <div
      {...rest}
      style={{
        background: `linear-gradient(160deg, ${C.glass}, ${C.glassStrong})`,
        backdropFilter: "blur(20px)",
        border: `1px solid ${C.glassBorder}`,
        borderRadius: 24,
        boxShadow: glow ? `0 0 60px ${C.glow}, inset 0 1px 0 rgba(255,255,255,0.06)` : `inset 0 1px 0 rgba(255,255,255,0.06)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children, icon }) {
  const C = useTheme();
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      color: C.gold, fontSize: 12, letterSpacing: 2.5,
      textTransform: "uppercase", fontWeight: 700, marginBottom: 24
    }}>
      {icon && <span style={{ fontSize: 16 }}>{icon}</span>}
      {children}
    </div>
  );
}

let __fieldIdCounter = 0;
function Field({ label, prefix, value, onChange, placeholder, type = "text", maxLength }) {
  const C = useTheme();
  const idRef = useRef(null);
  if (idRef.current === null) {
    __fieldIdCounter += 1;
    idRef.current = `lvos-field-${__fieldIdCounter}`;
  }
  const effectiveMaxLength = maxLength ?? (type === "number" ? 15 : 60);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <label htmlFor={idRef.current} style={{ color: C.muted, fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase" }}>{label}</label>
      <div style={{ position: "relative" }}>
        {prefix && (
          <span aria-hidden="true" style={{
            position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)",
            color: C.neon, fontWeight: 700, fontSize: 14, pointerEvents: "none"
          }}>{prefix}</span>
        )}
        <input
          id={idRef.current}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={effectiveMaxLength}
          aria-label={label}
          style={{
            width: "100%", boxSizing: "border-box",
            background: C.inputBg, border: `1px solid ${C.glassBorder}`,
            borderRadius: 12, padding: `14px 16px 14px ${prefix ? "40px" : "16px"}`,
            color: C.ice, fontSize: 16, fontWeight: 500, outline: "none",
            transition: "border-color 0.2s, box-shadow 0.2s",
          }}
          onFocus={(e) => { e.target.style.borderColor = C.neon; e.target.style.boxShadow = `0 0 0 3px ${C.glow}`; }}
          onBlur={(e) => { e.target.style.borderColor = C.glassBorder; e.target.style.boxShadow = "none"; }}
        />
      </div>
    </div>
  );
}

function ResultCard({ icon, label, value, sub, color, delay = 0 }) {
  const C = useTheme();
  const finalColor = color || C.emerald;
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <Glass style={{
      padding: "28px 24px", flex: 1, minWidth: 180,
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(20px)",
      transition: "opacity 0.5s ease, transform 0.5s ease",
    }}>
      <div style={{ fontSize: 30, marginBottom: 8 }}>{icon}</div>
      <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
      <div style={{ color: finalColor, fontSize: 34, fontWeight: 900, lineHeight: 1, marginBottom: 4 }}>{value}</div>
      {sub && <div style={{ color: C.muted, fontSize: 13 }}>{sub}</div>}
    </Glass>
  );
}

// ─── Particle background ─────────────────────────────────────────────────────
function ParticleField() {
  const C = useTheme();
  const particles = useMemo(() =>
    Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 20 + 15,
      delay: Math.random() * -20,
      gold: Math.random() > 0.6,
    })), []);
  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: "absolute", left: `${p.left}%`, top: `${p.top}%`,
          width: p.size, height: p.size, borderRadius: "50%",
          background: p.gold ? C.gold : C.neon,
          opacity: C.name === "light" ? 0.35 : 0.5,
          boxShadow: `0 0 ${p.size * 3}px ${p.gold ? C.gold : C.neon}`,
          animation: `float ${p.duration}s ${p.delay}s infinite linear`,
        }} />
      ))}
    </div>
  );
}
// ═══════════════════════════════════════════════════════════════════════════
// MÓDULO: Preço em Vida (contador dramático)
// ═══════════════════════════════════════════════════════════════════════════
function PriceInLife({ results, productName }) {
  const C = useTheme();
  const { t } = useLang();
  const { fmtNum } = useFmt();
  const animHours = useCountUp(results?.hoursNeeded || 0, 1800);
  const animMins = useCountUp(results?.minsNeeded || 0, 1800);
  const animDays = useCountUp(results?.daysNeeded || 0, 1800);
  const animMonths = useCountUp(results?.monthsNeeded || 0, 2000);

  return (
    <Glass glow style={{ padding: 36, marginBottom: 24, textAlign: "center" }}>
      <div style={{ color: C.muted, fontSize: 12, letterSpacing: 2, marginBottom: 6 }}>{t.thisProductCosts}</div>
      <div style={{ color: C.ice, fontSize: 20, fontWeight: 700, marginBottom: 28 }}>{productName}</div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 32 }}>
        <div>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.neon, lineHeight: 1, textShadow: `0 0 30px ${C.glow}` }}>
            {fmtNum(animHours, 0)}
          </div>
          <div style={{ color: C.muted, fontSize: 12, letterSpacing: 1, marginTop: 6 }}>{t.hoursOfLife}</div>
        </div>
        <div>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.gold, lineHeight: 1 }}>
            {fmtNum(animMins, 0)}
          </div>
          <div style={{ color: C.muted, fontSize: 12, letterSpacing: 1, marginTop: 6 }}>{t.minutes}</div>
        </div>
        <div>
          <div style={{ fontSize: 44, fontWeight: 900, color: "#60A5FA", lineHeight: 1 }}>
            {fmtNum(animDays, 0)}
          </div>
          <div style={{ color: C.muted, fontSize: 12, letterSpacing: 1, marginTop: 6 }}>{t.workDays}</div>
        </div>
        <div>
          <div style={{ fontSize: 44, fontWeight: 900, color: "#F472B6", lineHeight: 1 }}>
            {fmtNum(animMonths)}
          </div>
          <div style={{ color: C.muted, fontSize: 12, letterSpacing: 1, marginTop: 6 }}>{t.productiveMonths}</div>
        </div>
      </div>
    </Glass>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MÓDULO 3: Choque de Realidade
// ═══════════════════════════════════════════════════════════════════════════
const EXPENSE_KEYS = [
  { id: "netflix", icon: "🎬", suggested: 55 },
  { id: "spotify", icon: "🎵", suggested: 22 },
  { id: "delivery", icon: "🍔", suggested: 400 },
  { id: "cafe", icon: "☕", suggested: 180 },
  { id: "uber", icon: "🚗", suggested: 250 },
  { id: "cigarro", icon: "🚬", suggested: 300 },
];

const EXPENSE_NAMES = {
  pt: { netflix: "Netflix", spotify: "Spotify", delivery: "Delivery", cafe: "Café", uber: "Uber", cigarro: "Cigarro" },
  en: { netflix: "Netflix", spotify: "Spotify", delivery: "Delivery", cafe: "Coffee", uber: "Uber", cigarro: "Cigarettes" },
  es: { netflix: "Netflix", spotify: "Spotify", delivery: "Delivery", cafe: "Café", uber: "Uber", cigarro: "Cigarrillos" },
};

function RealityShock() {
  const C = useTheme();
  const { t, lang } = useLang();
  const { fmt } = useFmt();
  const [expenses, setExpenses] = useState(
    EXPENSE_KEYS.map(e => ({ ...e, value: e.suggested, active: ["netflix", "delivery", "cafe"].includes(e.id), custom: false }))
  );
  const [revealed, setRevealed] = useState(false);
  const [newName, setNewName] = useState("");
  const [newValue, setNewValue] = useState("");

  const toggle = (id) => setExpenses(es => es.map(e => e.id === id ? { ...e, active: !e.active } : e));
  const updateVal = (id, val) => setExpenses(es => es.map(e => e.id === id ? { ...e, value: Math.max(parseFloat(val) || 0, 0) } : e));
  const updateName = (id, val) => setExpenses(es => es.map(e => e.id === id ? { ...e, name: val } : e));
  const removeExpense = (id) => setExpenses(es => es.filter(e => e.id !== id));

  const addExpense = () => {
    if (!newName.trim()) return;
    const val = Math.max(parseFloat(newValue) || 0, 0);
    setExpenses(es => [...es, {
      id: `custom-${Date.now()}`, icon: "💸", name: newName.trim(),
      value: val, active: true, custom: true,
    }]);
    setNewName(""); setNewValue("");
  };

  const getName = (e) => e.custom ? e.name : EXPENSE_NAMES[lang][e.id];

  const active = expenses.filter(e => e.active);
  const monthlyTotal = active.reduce((s, e) => s + e.value, 0);
  const yearlyTotal = monthlyTotal * 12;
  const fiveYear = yearlyTotal * 5;
  const tenYear = yearlyTotal * 10;

  const biggest = [...active].sort((a, b) => b.value - a.value)[0];

  return (
    <Glass style={{ padding: 36, marginBottom: 24 }}>
      <SectionLabel icon="💥">{t.realityShockTitle}</SectionLabel>
      <p style={{ color: C.muted, fontSize: 14, marginTop: -16, marginBottom: 28 }}>
        {t.realityShockDesc}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 18 }}>
        {expenses.map(e => (
          <div
            key={e.id}
            onClick={() => toggle(e.id)}
            role="checkbox"
            aria-checked={e.active}
            aria-label={`${getName(e)}${e.active ? "" : " (" + t.tapToActivate + ")"}`}
            tabIndex={0}
            onKeyDown={(ev) => {
              if (ev.key === "Enter" || ev.key === " ") {
                ev.preventDefault();
                toggle(e.id);
              }
            }}
            style={{
              cursor: "pointer", position: "relative",
              background: e.active ? `${C.emerald}15` : C.glassStrong,
              border: `1px solid ${e.active ? C.emerald + "60" : C.glassBorder}`,
              borderRadius: 16, padding: "16px 18px",
              display: "flex", alignItems: "center", gap: 12,
              transition: "all 0.2s"
            }}
            onFocus={(ev) => { ev.currentTarget.style.boxShadow = `0 0 0 3px ${C.glow}`; }}
            onBlur={(ev) => { ev.currentTarget.style.boxShadow = "none"; }}
          >
            <span aria-hidden="true" style={{ fontSize: 24, opacity: e.active ? 1 : 0.4 }}>{e.icon}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              {e.custom ? (
                <input
                  value={e.name}
                  onChange={ev => updateName(e.id, ev.target.value)}
                  onClick={ev => ev.stopPropagation()}
                  onKeyDown={ev => ev.stopPropagation()}
                  aria-label={t.addExpenseNamePlaceholder}
                  maxLength={40}
                  style={{
                    background: "transparent", border: "none", borderBottom: `1px solid ${C.glassBorder}`,
                    color: e.active ? C.ice : C.muted, fontWeight: 700, fontSize: 14, outline: "none",
                    width: "100%", padding: 0
                  }}
                />
              ) : (
                <div style={{ color: e.active ? C.ice : C.muted, fontWeight: 700, fontSize: 14 }}>{getName(e)}</div>
              )}
              {e.active ? (
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4 }} onClick={ev => ev.stopPropagation()}>
                  <span aria-hidden="true" style={{ color: C.muted, fontSize: 12 }}>{LANGS[lang].currencySymbol}</span>
                  <input
                    value={e.value}
                    onChange={ev => updateVal(e.id, ev.target.value)}
                    onKeyDown={ev => ev.stopPropagation()}
                    type="number"
                    maxLength={12}
                    aria-label={`${getName(e)} ${t.perMonthShort}`}
                    style={{
                      background: "transparent", border: "none", borderBottom: `1px solid ${C.glassBorder}`,
                      color: C.neon, fontSize: 13, fontWeight: 700, width: 60, outline: "none"
                    }}
                  />
                  <span style={{ color: C.muted, fontSize: 11 }}>{t.perMonthShort}</span>
                </div>
              ) : (
                <div style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>{t.tapToActivate}</div>
              )}
            </div>
            {e.custom && (
              <button
                onClick={(ev) => { ev.stopPropagation(); removeExpense(e.id); }}
                aria-label={`${t.removeExpense}: ${getName(e)}`}
                title={t.removeExpense}
                style={{
                  background: "transparent", border: "none", cursor: "pointer",
                  color: C.muted, fontSize: 16, padding: 4, lineHeight: 1, flexShrink: 0
                }}
              >✕</button>
            )}
            <div aria-hidden="true" style={{
              width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
              border: `2px solid ${e.active ? C.emerald : C.glassBorder}`,
              background: e.active ? C.emerald : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, color: C.bg
            }}>{e.active && "✓"}</div>
          </div>
        ))}
      </div>

      <div style={{
        display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 28,
        background: C.glassStrong, border: `1px dashed ${C.glassBorder}`,
        borderRadius: 16, padding: "14px 16px", alignItems: "center"
      }}>
        <span style={{ fontSize: 20 }}>💸</span>
        <input
          value={newName}
          onChange={e => setNewName(e.target.value)}
          placeholder={t.addExpenseNamePlaceholder}
          aria-label={t.addExpenseNamePlaceholder}
          maxLength={40}
          style={{
            flex: 2, minWidth: 120, background: "transparent", border: "none",
            borderBottom: `1px solid ${C.glassBorder}`, color: C.ice, fontSize: 14,
            outline: "none", padding: "4px 2px"
          }}
        />
        <input
          value={newValue}
          onChange={e => setNewValue(e.target.value)}
          placeholder={t.addExpenseValuePlaceholder}
          aria-label={t.addExpenseValuePlaceholder}
          type="number"
          min="0"
          style={{
            flex: 1, minWidth: 90, background: "transparent", border: "none",
            borderBottom: `1px solid ${C.glassBorder}`, color: C.neon, fontSize: 14,
            outline: "none", padding: "4px 2px"
          }}
        />
        <button
          onClick={addExpense}
          style={{
            background: C.emerald, border: "none", borderRadius: 10,
            padding: "8px 16px", color: "#fff", fontWeight: 700,
            cursor: "pointer", fontSize: 13, whiteSpace: "nowrap"
          }}
        >{t.addExpense}</button>
      </div>

      {active.length > 0 && (
        <button onClick={() => setRevealed(true)} style={{
          width: "100%", padding: "16px", marginBottom: revealed ? 28 : 0,
          background: revealed ? "transparent" : `linear-gradient(135deg, #7C2D12, ${C.gold})`,
          border: revealed ? `1px dashed ${C.glassBorder}` : "none",
          borderRadius: 14, color: revealed ? C.muted : "#1a1306",
          fontWeight: 800, fontSize: 15, cursor: "pointer"
        }}>
          {revealed ? `↻ ${t.recalculate}` : `💣 ${t.revealShock}`}
        </button>
      )}

      {revealed && active.length > 0 && (
        <div style={{ animation: "fadeIn 0.6s ease" }}>
          <div style={{
            background: `linear-gradient(135deg, rgba(239,68,68,0.12), transparent)`,
            border: `1px solid rgba(239,68,68,0.3)`, borderRadius: 16, padding: 24,
            marginBottom: 20, textAlign: "center"
          }}>
            <div style={{ color: C.ice, fontSize: 17, lineHeight: 1.6 }}>
              {biggest && (
                <>{t.biggestExpense}, <strong style={{ color: C.danger }}>{getName(biggest)}</strong>, {t.representsIn10Years}{" "}
                <strong style={{ color: C.danger }}>{fmt(biggest.value * 12 * 10)}</strong> {t.in10years}</>
              )}
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 14 }}>
            {[
              [t.perMonth, monthlyTotal, C.muted],
              [t.perYear, yearlyTotal, C.ice],
              [t.in5Years, fiveYear, C.gold],
              [t.in10Years, tenYear, C.danger],
            ].map(([label, val, color]) => (
              <div key={label} style={{
                background: C.glassStrong, borderRadius: 14, padding: "16px",
                border: `1px solid ${C.glassBorder}`, textAlign: "center"
              }}>
                <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1, marginBottom: 6 }}>{label.toUpperCase()}</div>
                <div style={{ color, fontSize: 20, fontWeight: 900 }}>{fmt(val)}</div>
              </div>
            ))}
          </div>

          <AIModuleAssistant
            buttonLabel={t.aiAnalyzeReality}
            module="reality"
          data={{ expenses: active.map(e => ({ name: getName(e), value: e.value })), monthlyTotal, tenYear, biggest: biggest ? getName(biggest) : "" }}
          />
        </div>
      )}
    </Glass>
  );
}
// ═══════════════════════════════════════════════════════════════════════════
// MÓDULO 4: E se você investisse?
// ═══════════════════════════════════════════════════════════════════════════
function InvestmentProjection() {
  const C = useTheme();
  const { t, lang } = useLang();
  const { fmt, fmtNum } = useFmt();
  const [monthly, setMonthly] = useState("400");
  const [rate, setRate] = useState("10");

  const years = [1, 5, 10, 20, 30];
  const m = Math.max(parseFloat(monthly) || 0, 0);
  const annualRate = Math.min(Math.max(parseFloat(rate) || 0, 0), 100) / 100;
  const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1;

  const calcFV = (months) => {
    if (monthlyRate === 0) return m * months;
    return m * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
  };

  const chartData = useMemo(() => {
    const points = [];
    for (let y = 0; y <= 30; y += 1) {
      points.push({ year: y, value: calcFV(y * 12), invested: m * 12 * y });
    }
    return points;
  }, [m, monthlyRate]);

  return (
    <Glass style={{ padding: 36, marginBottom: 24 }}>
      <SectionLabel icon="📈">{t.investTitle}</SectionLabel>
      <p style={{ color: C.muted, fontSize: 14, marginTop: -16, marginBottom: 24 }}>
        {t.investDesc}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
        <Field label={t.monthlyContribution} prefix={LANGS[lang].currencySymbol} value={monthly} onChange={setMonthly} type="number" />
        <Field label={t.estimatedAnnualRate} prefix="%" value={rate} onChange={setRate} type="number" />
      </div>

      <div style={{ height: 220, marginBottom: 24 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="investGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.neon} stopOpacity={0.5} />
                <stop offset="100%" stopColor={C.neon} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={C.glassBorder} vertical={false} />
            <XAxis dataKey="year" stroke={C.muted} fontSize={11} tickFormatter={v => `${v}${t.year[0].toLowerCase()}`} />
            <YAxis stroke={C.muted} fontSize={11} tickFormatter={v => `${fmtNum(v / 1000, 0)}k`} width={50} />
            <Tooltip
              formatter={(v, n) => [fmt(v), n === "value" ? t.investedValue : t.totalContributed]}
              labelFormatter={l => `${t.year} ${l}`}
              contentStyle={{ background: C.bgSoft, border: `1px solid ${C.glassBorder}`, borderRadius: 10, color: C.ice }}
            />
            <Area type="monotone" dataKey="value" stroke={C.neon} fill="url(#investGrad)" strokeWidth={2.5} />
            <Line type="monotone" dataKey="invested" stroke={C.muted} strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 12 }}>
        {years.map(y => (
          <div key={y} style={{
            background: C.glassStrong, border: `1px solid ${C.glassBorder}`,
            borderRadius: 14, padding: "14px 12px", textAlign: "center"
          }}>
            <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1 }}>{y} {y === 1 ? t.year.toUpperCase() : (t.year + "s").toUpperCase()}</div>
            <div style={{ color: C.neon, fontSize: 18, fontWeight: 900, marginTop: 4 }}>{fmt(calcFV(y * 12))}</div>
          </div>
        ))}
      </div>

      <AIModuleAssistant
        buttonLabel={t.aiAnalyzeInvest}
        module="invest"
          data={{ monthly: m, ratePct: annualRate * 100, fv10: calcFV(120), fv20: calcFV(240) }}
      />
    </Glass>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MÓDULO 8: Linha do Tempo da Vida
// ═══════════════════════════════════════════════════════════════════════════
function LifeTimeline({ results, productName }) {
  const C = useTheme();
  const { t } = useLang();
  const { fmtNum } = useFmt();
  const [age, setAge] = useState("28");
  const startAge = 18, endAge = 65;
  const currentAge = Math.min(Math.max(parseFloat(age) || 18, startAge), endAge);
  const totalProductiveMonths = (endAge - startAge) * 12;
  const livedMonths = (currentAge - startAge) * 12;
  const productMonths = results?.monthsNeeded || 0;

  const livedPct = (livedMonths / totalProductiveMonths) * 100;
  const productPct = Math.min((productMonths / totalProductiveMonths) * 100, 100 - livedPct);

  return (
    <Glass style={{ padding: 36, marginBottom: 24 }}>
      <SectionLabel icon="🧭">{t.timelineTitle}</SectionLabel>
      <p style={{ color: C.muted, fontSize: 14, marginTop: -16, marginBottom: 24 }}>
        {t.timelineDesc}
      </p>

      <div style={{ maxWidth: 160, marginBottom: 28 }}>
        <Field label={t.currentAge} value={age} onChange={setAge} type="number" />
      </div>

      <div style={{ position: "relative", marginBottom: 16 }}>
        <div style={{
          height: 28, borderRadius: 50, background: C.glassStrong,
          border: `1px solid ${C.glassBorder}`, overflow: "hidden", position: "relative", display: "flex"
        }}>
          <div style={{
            width: `${livedPct}%`, height: "100%",
            background: C.name === "light" ? "linear-gradient(90deg, #94A3B8, #64748B)" : "linear-gradient(90deg, #1E293B, #334155)",
          }} />
          {results && (
            <div style={{
              width: `${productPct}%`, height: "100%",
              background: `linear-gradient(90deg, ${C.gold}, #F59E0B)`,
              boxShadow: `0 0 20px ${C.gold}80`,
              transition: "width 1s cubic-bezier(.4,0,.2,1)"
            }} />
          )}
          <div style={{ flex: 1, background: "transparent" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
          <span style={{ color: C.muted, fontSize: 11 }}>{t.years18}</span>
          <span style={{ color: C.muted, fontSize: 11 }}>{t.years65}</span>
        </div>
      </div>

      {results && productMonths > 0 && (
        <div style={{
          background: `linear-gradient(135deg, ${C.gold}15, transparent)`,
          border: `1px solid ${C.gold}30`, borderRadius: 14, padding: "16px 20px",
          textAlign: "center", color: C.ice, fontSize: 16
        }}>
          {t.thisOccupies} <strong style={{ color: C.gold }}>{productName}</strong> {t.occupiesLifeTime}{" "}
          <strong style={{ color: C.gold }}>{fmtNum(productMonths)} {productMonths >= 2 ? t.monthsPlural : t.monthSingular}</strong> {t.ofYourProductiveLife}
        </div>
      )}
      {!results && (
        <div style={{ color: C.muted, fontSize: 13, textAlign: "center", padding: 12 }}>
          {t.calculateProductFirst}
        </div>
      )}
      {results && productMonths > 0 && (
        <AIModuleAssistant
          buttonLabel={t.aiAnalyzeTimeline}
          module="timeline"
          data={{ age: currentAge, name: productName, months: productMonths, pctRemaining: (productMonths / Math.max(totalProductiveMonths - livedMonths, 1)) * 100 }}
        />
      )}
    </Glass>
  );
}
// ═══════════════════════════════════════════════════════════════════════════
// MÓDULO 13: Assistente IA (classificação 🟢🟡🔴)
// ═══════════════════════════════════════════════════════════════════════════
// Calls the optional server AI. Returns parsed JSON or null (not configured,
// rate-limited, offline, malformed…). Once the server says the AI isn't
// configured, we stop asking for the rest of the session.
let serverAIUnavailable = false;
async function askServerAI(module, lang, data, requiredField) {
  if (serverAIUnavailable) return null;
  try {
    const res = await fetch("/api/claude", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ module, lang, data }),
    });
    if (res.status === 503 || res.status === 404) { serverAIUnavailable = true; return null; }
    if (!res.ok) return null;
    const payload = await res.json();
    const text = payload.content?.map(b => b.text || "").join("") || "";
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
    return parsed && typeof parsed === "object" && parsed[requiredField] ? parsed : null;
  } catch {
    return null;
  }
}

function SourceBadge({ source }) {
  const C = useTheme();
  const { t } = useLang();
  return (
    <div style={{ alignSelf: "flex-start", fontSize: 11, letterSpacing: 1, color: C.muted, border: `1px solid ${C.glassBorder}`, borderRadius: 50, padding: "3px 10px" }}>
      {source === "ai" ? `✨ ${t.aiSourceAI}` : `📊 ${t.aiSourceLocal}`}
    </div>
  );
}

function AIAssistant({ salary, product, productName, hours, pct }) {
  const C = useTheme();
  const { t, lang } = useLang();
  const { fmt, fmtNum } = useFmt();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [open, setOpen] = useState(false);
  const [hasError, setHasError] = useState(false);
  // An analysis is written in one language; drop it when the language changes
  // so a stale result never shows up mixed with the new UI language.
  useEffect(() => { setResult(null); setOpen(false); setHasError(false); }, [lang]);


  const analyze = async () => {
    if (loading) return;
    setLoading(true);
    setOpen(true);
    setResult(null);
    setHasError(false);
    // Free local analysis is always available; the server AI only upgrades it.
    let parsed = await askServerAI("purchase", lang, { salary, price: product, name: productName, hours, pct }, "classificacao");
    let source = parsed ? "ai" : "local";
    if (!parsed) {
      try { parsed = localAnalysis("purchase", lang, { salary, price: product, name: productName, hours, pct }, { fmt, fmtNum, t }); } catch { parsed = null; }
    }
    if (parsed) setResult({ ...parsed, _source: source });
    else setHasError(true);
    setLoading(false);
  };

  const classColors = {
    [t.verdictHealthy]: C.emerald,
    [t.verdictPlanning]: C.gold,
    [t.verdictHighImpact]: C.danger,
  };

  return (
    <Glass style={{ padding: 32, marginBottom: 24 }}>
      <SectionLabel icon="🤖">{t.aiAssistant}</SectionLabel>
      <button
        onClick={analyze}
        disabled={loading}
        aria-busy={loading}
        style={{
          width: "100%", padding: "18px 32px",
          background: loading ? C.glassStrong : `linear-gradient(135deg, #064E3B, ${C.emerald})`,
          border: "none", borderRadius: 16, cursor: loading ? "not-allowed" : "pointer",
          color: loading ? C.muted : "#fff", fontSize: 16, fontWeight: 700,
          letterSpacing: 0.5, display: "flex", alignItems: "center",
          justifyContent: "center", gap: 10,
          boxShadow: loading ? "none" : `0 0 30px ${C.glow}`,
          opacity: loading ? 0.7 : 1,
          transition: "opacity 0.2s, background 0.2s",
        }}
      >
        {loading ? `⏳ ${t.analyzing}` : `✨ ${t.analyzeThisPurchase}`}
      </button>

      {open && (
        <div style={{ marginTop: 20 }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <div style={{ fontSize: 36, marginBottom: 16, animation: "spin 1s linear infinite", display: "inline-block" }}>⚙️</div>
              <div style={{ color: C.muted }}>{t.analyzing}</div>
            </div>
          ) : hasError ? (
            <div style={{
              textAlign: "center", padding: 28,
              background: `${C.danger}10`, border: `1px solid ${C.danger}40`,
              borderRadius: 14
            }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>⚠️</div>
              <div style={{ color: C.ice, fontSize: 14, lineHeight: 1.6 }}>{t.aiError}</div>
            </div>
          ) : result && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18, animation: "fadeIn 0.4s ease" }}>
              <SourceBadge source={result._source} />
              <div style={{
                display: "flex", alignItems: "center", gap: 14,
                background: C.glassStrong, borderRadius: 14, padding: "16px 20px"
              }}>
                <span style={{ fontSize: 32 }}>{result.emoji}</span>
                <div style={{ color: classColors[result.classificacao] || C.ice, fontWeight: 900, fontSize: 19 }}>
                  {result.classificacao}
                </div>
              </div>
              <p style={{ color: C.ice, lineHeight: 1.7, fontSize: 14, margin: 0 }}>{result.risco}</p>
              {result.estrategias?.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {result.estrategias.map((s, i) => (
                    <span key={i} style={{
                      background: "rgba(34,197,94,0.08)", border: `1px solid ${C.emerald}30`,
                      borderRadius: 50, padding: "6px 16px", color: C.neon, fontSize: 13
                    }}>💡 {s}</span>
                  ))}
                </div>
              )}
              {result.economia && (
                <div style={{
                  background: `${C.gold}10`, border: `1px solid ${C.gold}30`,
                  borderRadius: 12, padding: "14px 18px", color: C.ice, fontSize: 14, lineHeight: 1.6
                }}>
                  🎯 <strong style={{ color: C.gold }}>{t.howToSave}</strong>{result.economia}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Glass>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Generic AI assistant for the other modules — same safety/UX guarantees as
// AIAssistant above (disabled-while-loading, real error state, prompt-injection
// guard via JSON.stringify + explicit "label only" framing) but with a response
// shape that fits open-ended analysis instead of forcing every module into the
// purchase-specific traffic-light classification.
// ═══════════════════════════════════════════════════════════════════════════
function AIModuleAssistant({ buttonLabel, module, data }) {
  const C = useTheme();
  const { t, lang } = useLang();
  const { fmt, fmtNum } = useFmt();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [open, setOpen] = useState(false);
  const [hasError, setHasError] = useState(false);
  // An analysis is written in one language; drop it when the language changes
  // so a stale result never shows up mixed with the new UI language.
  useEffect(() => { setResult(null); setOpen(false); setHasError(false); }, [lang]);


  const analyze = async () => {
    if (loading) return;
    setLoading(true);
    setOpen(true);
    setResult(null);
    setHasError(false);
    // Free local analysis is always available; the server AI only upgrades it.
    let parsed = await askServerAI(module, lang, data, "headline");
    let source = parsed ? "ai" : "local";
    if (!parsed) {
      try { parsed = localAnalysis(module, lang, data, { fmt, fmtNum, t }); } catch { parsed = null; }
    }
    if (parsed) setResult({ ...parsed, _source: source });
    else setHasError(true);
    setLoading(false);
  };

  return (
    <Glass style={{ padding: 32, marginTop: 24 }}>
      <SectionLabel icon="🤖">{t.aiAssistant}</SectionLabel>
      <button
        onClick={analyze}
        disabled={loading}
        aria-busy={loading}
        style={{
          width: "100%", padding: "18px 32px",
          background: loading ? C.glassStrong : `linear-gradient(135deg, #064E3B, ${C.emerald})`,
          border: "none", borderRadius: 16, cursor: loading ? "not-allowed" : "pointer",
          color: loading ? C.muted : "#fff", fontSize: 16, fontWeight: 700,
          letterSpacing: 0.5, display: "flex", alignItems: "center",
          justifyContent: "center", gap: 10,
          boxShadow: loading ? "none" : `0 0 30px ${C.glow}`,
          opacity: loading ? 0.7 : 1,
          transition: "opacity 0.2s, background 0.2s",
        }}
      >
        {loading ? `⏳ ${t.analyzing}` : `✨ ${buttonLabel}`}
      </button>

      {open && (
        <div style={{ marginTop: 20 }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <div style={{ fontSize: 36, marginBottom: 16, animation: "spin 1s linear infinite", display: "inline-block" }}>⚙️</div>
              <div style={{ color: C.muted }}>{t.analyzing}</div>
            </div>
          ) : hasError ? (
            <div style={{
              textAlign: "center", padding: 28,
              background: `${C.danger}10`, border: `1px solid ${C.danger}40`,
              borderRadius: 14
            }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>⚠️</div>
              <div style={{ color: C.ice, fontSize: 14, lineHeight: 1.6 }}>{t.aiError}</div>
            </div>
          ) : result && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18, animation: "fadeIn 0.4s ease" }}>
              <SourceBadge source={result._source} />
              <div style={{
                display: "flex", alignItems: "center", gap: 14,
                background: C.glassStrong, borderRadius: 14, padding: "16px 20px"
              }}>
                {result.emoji && <span style={{ fontSize: 32 }}>{result.emoji}</span>}
                <div style={{ color: C.gold, fontWeight: 900, fontSize: 18, lineHeight: 1.3 }}>
                  {result.headline}
                </div>
              </div>
              {result.body && (
                <p style={{ color: C.ice, lineHeight: 1.7, fontSize: 14, margin: 0 }}>{result.body}</p>
              )}
              {result.bullets?.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {result.bullets.map((s, i) => (
                    <span key={i} style={{
                      background: "rgba(34,197,94,0.08)", border: `1px solid ${C.emerald}30`,
                      borderRadius: 50, padding: "6px 16px", color: C.neon, fontSize: 13
                    }}>💡 {s}</span>
                  ))}
                </div>
              )}
              {result.highlight && (
                <div style={{
                  background: `${C.gold}10`, border: `1px solid ${C.gold}30`,
                  borderRadius: 12, padding: "14px 18px", color: C.ice, fontSize: 14, lineHeight: 1.6
                }}>
                  🎯 {result.highlight}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Glass>
  );
}

function CompareMode({ salaryHour }) {
  const C = useTheme();
  const { t } = useLang();
  const { fmtNum } = useFmt();
  const [items, setItems] = useState([
    { id: 1, name: "iPhone 16 Pro", price: 10000 },
    { id: 2, name: "MacBook Air M4", price: 12000 },
  ]);
  const update = (id, field, val) => setItems(its => its.map(it => it.id === id ? { ...it, [field]: val } : it));
  const withHours = items.map(it => ({ ...it, hours: salaryHour > 0 ? it.price / salaryHour : 0 }));
  const maxH = Math.max(...withHours.map(x => x.hours), 1);
  const colors = [C.neon, C.gold, "#60A5FA", "#F472B6"];

  return (
    <Glass style={{ padding: 32 }}>
      <SectionLabel icon="⚖️">{t.compareTitle}</SectionLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
        {withHours.map((it, idx) => {
          const barPct = maxH > 0 ? (it.hours / maxH) * 100 : 0;
          const col = colors[idx % colors.length];
          return (
            <div key={it.id}>
              <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <input value={it.name} onChange={e => update(it.id, "name", e.target.value)} maxLength={40} aria-label={`${t.itemNameAria} ${idx + 1}`} style={{
                  flex: 2, background: C.inputBg, border: `1px solid ${C.glassBorder}`,
                  borderRadius: 10, padding: "10px 14px", color: C.ice, fontSize: 14, outline: "none"
                }} />
                <input value={it.price} onChange={e => update(it.id, "price", Math.max(parseFloat(e.target.value) || 0, 0))} type="number" min="0" aria-label={`${t.itemPriceAria} ${idx + 1}`} style={{
                  flex: 1, background: C.inputBg, border: `1px solid ${C.glassBorder}`,
                  borderRadius: 10, padding: "10px 14px", color: C.ice, fontSize: 14, outline: "none"
                }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ flex: 1, background: C.glassStrong, borderRadius: 50, height: 10, overflow: "hidden" }}>
                  <div style={{ width: `${barPct}%`, height: "100%", background: `linear-gradient(90deg, ${col}80, ${col})`, borderRadius: 50, transition: "width 0.8s" }} />
                </div>
                <span style={{ color: col, fontWeight: 700, fontSize: 14, minWidth: 60, textAlign: "right" }}>{fmtNum(it.hours)}h</span>
              </div>
            </div>
          );
        })}
      </div>
      <button onClick={() => setItems(its => [...its, { id: Date.now(), name: t.newProductDefault, price: 5000 }])} style={{
        background: "transparent", border: `1px dashed ${C.glassBorder}`, borderRadius: 10,
        padding: "10px 20px", color: C.muted, cursor: "pointer", fontSize: 14, width: "100%"
      }}>{t.addProduct}</button>

      {salaryHour > 0 && withHours.length >= 2 && (
        <AIModuleAssistant
          buttonLabel={t.aiAnalyzeCompare}
          module="compare"
          data={{ hourly: salaryHour, items: withHours.map(it => ({ name: it.name, price: it.price, hours: it.hours })) }}
        />
      )}
    </Glass>
  );
}

function DreamMode({ salaryHour, hoursDay, daysMonth }) {
  const C = useTheme();
  const { t } = useLang();
  const { fmt, fmtNum } = useFmt();
  const [dreams, setDreams] = useState([
    { id: 1, name: t.defaultGoalHome, price: 350000, icon: "🏠" },
    { id: 2, name: t.defaultGoalTrip, price: 80000, icon: "✈️" },
  ]);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [showError, setShowError] = useState(false);

  const addDream = () => {
    if (!newName.trim() || !newPrice || parseFloat(newPrice) <= 0) {
      setShowError(true);
      return;
    }
    setDreams(d => [...d, { id: Date.now(), name: newName.trim(), price: parseFloat(newPrice), icon: "⭐" }]);
    setNewName(""); setNewPrice(""); setShowError(false);
  };
  const removeDream = (id) => setDreams(d => d.filter(x => x.id !== id));
  const total = dreams.reduce((s, d) => s + d.price, 0);
  const totalHours = salaryHour > 0 ? total / salaryHour : 0;
  const totalMonths = (hoursDay * daysMonth) > 0 ? totalHours / (hoursDay * daysMonth) : 0;

  return (
    <Glass style={{ padding: 32 }}>
      <SectionLabel icon="🌟">{t.dreamTitle}</SectionLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
        {dreams.map(d => {
          const dHours = salaryHour > 0 ? d.price / salaryHour : 0;
          const dMonths = (hoursDay * daysMonth) > 0 ? dHours / (hoursDay * daysMonth) : 0;
          return (
            <div key={d.id} style={{
              display: "flex", alignItems: "center", gap: 14,
              background: C.glassStrong, borderRadius: 14, padding: "16px 18px",
              border: `1px solid ${C.glassBorder}`
            }}>
              <span aria-hidden="true" style={{ fontSize: 22 }}>{d.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: C.ice, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.name}</div>
                <div style={{ color: C.muted, fontSize: 13 }}>{fmt(d.price)} • {fmtNum(dHours)}h • {fmtNum(dMonths)} {t.months}</div>
              </div>
              <button
                onClick={() => removeDream(d.id)}
                aria-label={`${t.removeDream}: ${d.name}`}
                title={t.removeDream}
                style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", fontSize: 18, flexShrink: 0, padding: 4 }}
              >✕</button>
            </div>
          );
        })}
      </div>

      <div style={{
        display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 8,
        background: C.glassStrong, border: `1px dashed ${C.glassBorder}`,
        borderRadius: 16, padding: "14px 16px", alignItems: "center"
      }}>
        <span aria-hidden="true" style={{ fontSize: 20 }}>⭐</span>
        <input
          value={newName}
          onChange={e => { setNewName(e.target.value); setShowError(false); }}
          placeholder={t.addGoalPlaceholder}
          maxLength={40}
          aria-label={t.addGoalPlaceholder}
          style={{
            flex: 2, minWidth: 140, background: "transparent", border: "none",
            borderBottom: `1px solid ${C.glassBorder}`, color: C.ice, fontSize: 14,
            outline: "none", padding: "4px 2px"
          }}
        />
        <input
          value={newPrice}
          onChange={e => { setNewPrice(e.target.value); setShowError(false); }}
          placeholder={t.addPricePlaceholder}
          type="number"
          maxLength={15}
          aria-label={t.addPricePlaceholder}
          style={{
            flex: 1, minWidth: 100, background: "transparent", border: "none",
            borderBottom: `1px solid ${C.glassBorder}`, color: C.neon, fontSize: 14,
            outline: "none", padding: "4px 2px"
          }}
        />
        <button
          onClick={addDream}
          style={{
            background: C.emerald, border: "none", borderRadius: 10,
            padding: "10px 18px", color: "#fff", fontWeight: 700,
            cursor: "pointer", fontSize: 14, whiteSpace: "nowrap"
          }}
        >{t.addDream}</button>
      </div>
      {showError && (
        <div style={{ color: C.danger, fontSize: 12, marginBottom: 16 }}>
          {t.addGoalPlaceholder} / {t.addPricePlaceholder}
        </div>
      )}
      <div style={{ height: showError ? 8 : 24 }} />

      {totalHours > 0 && (
        <div style={{
          background: `linear-gradient(135deg, rgba(16,185,129,0.15), transparent)`,
          border: `1px solid ${C.emerald}40`, borderRadius: 16, padding: 24, textAlign: "center"
        }}>
          <div style={{ color: C.muted, fontSize: 11, letterSpacing: 2, marginBottom: 8 }}>{t.totalDreamCost}</div>
          <div style={{ color: C.gold, fontSize: 38, fontWeight: 900, marginBottom: 4 }}>{fmt(total)}</div>
          <div style={{ color: C.ice, fontSize: 15 }}>{fmtNum(totalHours)}h · <strong style={{ color: C.neon }}>{fmtNum(totalMonths)} {t.months}</strong></div>
        </div>
      )}

      {totalHours > 0 && dreams.length >= 1 && (
        <AIModuleAssistant
          buttonLabel={t.aiAnalyzeDream}
          module="dream"
          data={{ total, totalMonths, goals: dreams.map(d => ({ name: d.name, price: d.price, months: (salaryHour > 0 && hoursDay * daysMonth > 0) ? d.price / salaryHour / (hoursDay * daysMonth) : 0 })) }}
        />
      )}
    </Glass>
  );
}
// ═══════════════════════════════════════════════════════════════════════════
// MÓDULO 11: Modo Casal
// ═══════════════════════════════════════════════════════════════════════════
function CoupleMode({ initialSalary }) {
  const C = useTheme();
  const { t, lang } = useLang();
  const { fmt, fmtNum } = useFmt();
  const prefillSalary = parseFloat(initialSalary) > 0 ? String(parseFloat(initialSalary)) : "5000";
  const [p1, setP1] = useState({ name: t.you, salary: prefillSalary });
  const [p2, setP2] = useState({ name: t.partner, salary: "4000" });
  const [goals, setGoals] = useState([
    { id: 1, name: t.defaultGoalHome, price: 400000, icon: "🏠" },
    { id: 2, name: t.defaultGoalTrip, price: 15000, icon: "✈️" },
  ]);
  const [newGoal, setNewGoal] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [showGoalError, setShowGoalError] = useState(false);
  const wasPrefilled = parseFloat(initialSalary) > 0;

  const s1 = Math.max(parseFloat(p1.salary) || 0, 0);
  const s2 = Math.max(parseFloat(p2.salary) || 0, 0);
  const combined = s1 + s2;
  const hoursDay = 8, daysMonth = 22;
  const combinedHour = combined / (hoursDay * daysMonth);

  const addGoal = () => {
    if (!newGoal.trim() || !newPrice || parseFloat(newPrice) <= 0) {
      setShowGoalError(true);
      return;
    }
    setGoals(g => [...g, { id: Date.now(), name: newGoal.trim(), price: parseFloat(newPrice), icon: "💞" }]);
    setNewGoal(""); setNewPrice(""); setShowGoalError(false);
  };
  const removeGoal = (id) => setGoals(g => g.filter(x => x.id !== id));

  const p1Share = combined > 0 ? (s1 / combined) * 100 : 50;
  const p2Share = combined > 0 ? (s2 / combined) * 100 : 50;

  return (
    <Glass glow style={{ padding: 36, marginBottom: 24 }}>
      <SectionLabel icon="💞">{t.coupleTitle}</SectionLabel>
      <p style={{ color: C.muted, fontSize: 14, marginTop: -16, marginBottom: 28 }}>
        {t.coupleIntro}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20, marginBottom: 28 }}>
        <Glass style={{ padding: 22, border: `1px solid ${C.neon}30` }}>
          <Field label={t.name} value={p1.name} onChange={v => setP1(p => ({ ...p, name: v }))} />
          <div style={{ height: 14 }} />
          <Field label={t.monthlySalary} prefix={LANGS[lang].currencySymbol} value={p1.salary} onChange={v => setP1(p => ({ ...p, salary: v }))} type="number" />
          {wasPrefilled && (
            <div style={{ color: C.muted, fontSize: 11, marginTop: 6, lineHeight: 1.4 }}>✓ {t.prefilledFromCalculator}</div>
          )}
        </Glass>
        <Glass style={{ padding: 22, border: `1px solid ${C.gold}30` }}>
          <Field label={t.name} value={p2.name} onChange={v => setP2(p => ({ ...p, name: v }))} />
          <div style={{ height: 14 }} />
          <Field label={t.monthlySalary} prefix={LANGS[lang].currencySymbol} value={p2.salary} onChange={v => setP2(p => ({ ...p, salary: v }))} type="number" />
        </Glass>
      </div>

      <div style={{
        background: C.glassStrong, border: `1px solid ${C.glassBorder}`,
        borderRadius: 16, padding: 24, marginBottom: 28, textAlign: "center"
      }}>
        <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1.5, marginBottom: 8 }}>{t.combinedIncome}</div>
        <div style={{ color: C.neon, fontSize: 36, fontWeight: 900, marginBottom: 14 }}>{fmt(combined)}</div>
        <div style={{ display: "flex", borderRadius: 50, overflow: "hidden", height: 16 }}>
          <div style={{ width: `${p1Share}%`, background: `linear-gradient(90deg, #064E3B, ${C.neon})` }} />
          <div style={{ width: `${p2Share}%`, background: `linear-gradient(90deg, ${C.gold}, #F59E0B)` }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12, color: C.muted }}>
          <span>{p1.name}: {fmtNum(p1Share, 0)}%</span>
          <span>{p2.name}: {fmtNum(p2Share, 0)}%</span>
        </div>
      </div>

      <SectionLabel icon="🎯">{t.sharedGoals}</SectionLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
        {goals.map(g => {
          const gHours = combinedHour > 0 ? g.price / combinedHour : 0;
          const gMonths = gHours / (hoursDay * daysMonth);
          return (
            <div key={g.id} style={{
              display: "flex", alignItems: "center", gap: 14,
              background: C.glassStrong, borderRadius: 14, padding: "16px 18px",
              border: `1px solid ${C.glassBorder}`
            }}>
              <span aria-hidden="true" style={{ fontSize: 22 }}>{g.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: C.ice, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.name}</div>
                <div style={{ color: C.muted, fontSize: 13 }}>
                  {fmt(g.price)} · {t.together}: {fmtNum(gMonths)} {t.months}
                </div>
              </div>
              <button
                onClick={() => removeGoal(g.id)}
                aria-label={`${t.removeDream}: ${g.name}`}
                title={t.removeDream}
                style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", fontSize: 18, flexShrink: 0, padding: 4 }}
              >✕</button>
            </div>
          );
        })}
      </div>

      <div style={{
        display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 8,
        background: C.glassStrong, border: `1px dashed ${C.glassBorder}`,
        borderRadius: 16, padding: "14px 16px", alignItems: "center"
      }}>
        <span aria-hidden="true" style={{ fontSize: 20 }}>💞</span>
        <input
          value={newGoal}
          onChange={e => { setNewGoal(e.target.value); setShowGoalError(false); }}
          placeholder={t.addGoalShared}
          maxLength={40}
          aria-label={t.addGoalShared}
          style={{
            flex: 2, minWidth: 140, background: "transparent", border: "none",
            borderBottom: `1px solid ${C.glassBorder}`, color: C.ice, fontSize: 14,
            outline: "none", padding: "4px 2px"
          }}
        />
        <input
          value={newPrice}
          onChange={e => { setNewPrice(e.target.value); setShowGoalError(false); }}
          placeholder={t.addPricePlaceholder}
          type="number"
          maxLength={15}
          aria-label={t.addPricePlaceholder}
          style={{
            flex: 1, minWidth: 100, background: "transparent", border: "none",
            borderBottom: `1px solid ${C.glassBorder}`, color: C.neon, fontSize: 14,
            outline: "none", padding: "4px 2px"
          }}
        />
        <button
          onClick={addGoal}
          style={{
            background: C.emerald, border: "none", borderRadius: 10,
            padding: "10px 18px", color: "#fff", fontWeight: 700,
            cursor: "pointer", fontSize: 14, whiteSpace: "nowrap"
          }}
        >{t.addGoalButton}</button>
      </div>
      {showGoalError && (
        <div style={{ color: C.danger, fontSize: 12 }}>
          {t.addGoalShared} / {t.addPricePlaceholder}
        </div>
      )}

      {combined > 0 && goals.length >= 1 && (
        <AIModuleAssistant
          buttonLabel={t.aiAnalyzeCouple}
          module="couple"
          data={{ nameA: p1.name, incomeA: s1, nameB: p2.name, incomeB: s2, combined, goals: goals.map(g => ({ name: g.name, price: g.price })) }}
        />
      )}
    </Glass>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MÓDULO 7: Liberdade Financeira
// ═══════════════════════════════════════════════════════════════════════════
function FinancialFreedom({ initialSalary }) {
  const C = useTheme();
  const { t, lang } = useLang();
  const { fmt, fmtNum } = useFmt();
  const salaryNum = parseFloat(initialSalary) || 0;
  // Conservative starting estimate (70% of income as expenses) — just a prefilled
  // suggestion the user is expected to adjust, not an assumption presented as fact.
  const estimatedExpenses = salaryNum > 0 ? String(Math.round(salaryNum * 0.7)) : "4000";
  const wasPrefilled = salaryNum > 0;
  const [monthlyExpenses, setMonthlyExpenses] = useState(estimatedExpenses);
  const [currentWealth, setCurrentWealth] = useState("20000");
  const [monthlyInvest, setMonthlyInvest] = useState("1000");
  const [rate, setRate] = useState("8");

  const expenses = Math.max(parseFloat(monthlyExpenses) || 0, 0);
  const wealth = Math.max(parseFloat(currentWealth) || 0, 0);
  const invest = Math.max(parseFloat(monthlyInvest) || 0, 0);
  const annualRate = Math.max(parseFloat(rate) || 0, 0) / 100;
  const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1;

  const target = (expenses * 12) / 0.04;
  const hasValidTarget = target > 0;
  const missing = hasValidTarget ? Math.max(target - wealth, 0) : 0;

  const monthsToFreedom = useMemo(() => {
    if (!hasValidTarget) return null;
    if (wealth >= target) return 0;
    if (invest <= 0 && monthlyRate <= 0) return Infinity;
    let w = wealth;
    let months = 0;
    const maxMonths = 12 * 80;
    while (w < target && months < maxMonths) {
      w = w * (1 + monthlyRate) + invest;
      months++;
    }
    return months >= maxMonths ? Infinity : months;
  }, [wealth, invest, monthlyRate, target, hasValidTarget]);

  const chartData = useMemo(() => {
    const points = [];
    let w = wealth;
    const maxYears = 40;
    for (let y = 0; y <= maxYears; y++) {
      points.push({ year: y, value: w, target: hasValidTarget ? target : 0 });
      for (let m = 0; m < 12; m++) w = w * (1 + monthlyRate) + invest;
    }
    return points;
  }, [wealth, invest, monthlyRate, target, hasValidTarget]);

  const pct = hasValidTarget ? Math.min((wealth / target) * 100, 100) : 0;
  const years = (monthsToFreedom === null || monthsToFreedom === Infinity) ? null : Math.floor(monthsToFreedom / 12);
  const remMonths = (monthsToFreedom === null || monthsToFreedom === Infinity) ? null : monthsToFreedom % 12;

  return (
    <Glass glow style={{ padding: 36, marginBottom: 24 }}>
      <SectionLabel icon="🗽">{t.freedomTitle}</SectionLabel>
      <p style={{ color: C.muted, fontSize: 14, marginTop: -16, marginBottom: 28 }}>
        {t.freedomIntro}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: wasPrefilled ? 10 : 28 }}>
        <Field label={t.monthlyExpenses} prefix={LANGS[lang].currencySymbol} value={monthlyExpenses} onChange={setMonthlyExpenses} type="number" />
        <Field label={t.currentWealth} prefix={LANGS[lang].currencySymbol} value={currentWealth} onChange={setCurrentWealth} type="number" />
        <Field label={t.monthlyInvestment} prefix={LANGS[lang].currencySymbol} value={monthlyInvest} onChange={setMonthlyInvest} type="number" />
        <Field label={t.estimatedAnnualRate} prefix="%" value={rate} onChange={setRate} type="number" />
      </div>
      {wasPrefilled && (
        <div style={{ color: C.muted, fontSize: 11, marginBottom: 18, lineHeight: 1.4 }}>✓ {t.prefilledFromCalculator}</div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginBottom: 28 }}>
        <div style={{ flex: 1, minWidth: 180, background: C.glassStrong, border: `1px solid ${C.glassBorder}`, borderRadius: 16, padding: 20, textAlign: "center" }}>
          <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1.5, marginBottom: 8 }}>{t.requiredWealth}</div>
          <div style={{ color: C.gold, fontSize: 26, fontWeight: 900 }}>{hasValidTarget ? fmt(target) : "—"}</div>
        </div>
        <div style={{ flex: 1, minWidth: 180, background: C.glassStrong, border: `1px solid ${C.glassBorder}`, borderRadius: 16, padding: 20, textAlign: "center" }}>
          <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1.5, marginBottom: 8 }}>{t.missingAmount}</div>
          <div style={{ color: C.danger, fontSize: 26, fontWeight: 900 }}>{hasValidTarget ? fmt(missing) : "—"}</div>
        </div>
        <div style={{ flex: 1, minWidth: 180, background: C.glassStrong, border: `1px solid ${C.glassBorder}`, borderRadius: 16, padding: 20, textAlign: "center" }}>
          <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1.5, marginBottom: 8 }}>{t.estimatedTime}</div>
          <div style={{ color: C.neon, fontSize: 26, fontWeight: 900 }}>
            {years === null ? "—" : years > 0 ? `${years}a ${remMonths}m` : `${remMonths}m`}
          </div>
        </div>
      </div>

      {!hasValidTarget && (
        <div style={{
          background: `${C.gold}12`, border: `1px solid ${C.gold}30`, borderRadius: 12,
          padding: "12px 18px", marginBottom: 24, color: C.ice, fontSize: 13, textAlign: "center"
        }}>
          ⚠️ {t.freedomNeedsExpenses}
        </div>
      )}

      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ color: C.ice, fontSize: 13 }}>{t.progressToFreedom}</span>
          <span style={{ color: C.neon, fontWeight: 700, fontSize: 13 }}>{fmtNum(pct, 1)}%</span>
        </div>
        <div style={{ background: C.glassStrong, borderRadius: 50, height: 16, overflow: "hidden" }}>
          <div style={{
            width: `${pct}%`, height: "100%",
            background: `linear-gradient(90deg, #064E3B, ${C.neon})`,
            boxShadow: `0 0 20px ${C.glow}`,
            borderRadius: 50, transition: "width 1s cubic-bezier(.4,0,.2,1)"
          }} />
        </div>
      </div>

      <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1.5, marginBottom: 12 }}>{t.wealthEvolution}</div>
      <div style={{ height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="freedomGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.neon} stopOpacity={0.5} />
                <stop offset="100%" stopColor={C.neon} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={C.glassBorder} vertical={false} />
            <XAxis dataKey="year" stroke={C.muted} fontSize={11} tickFormatter={v => `${v}${t.year[0].toLowerCase()}`} />
            <YAxis stroke={C.muted} fontSize={11} tickFormatter={v => `${fmtNum(v / 1000, 0)}k`} width={50} />
            <Tooltip
              formatter={(v, n) => [fmt(v), n === "value" ? t.wealth : t.freedomGoal]}
              labelFormatter={l => `${t.year} ${l}`}
              contentStyle={{ background: C.bgSoft, border: `1px solid ${C.glassBorder}`, borderRadius: 10, color: C.ice }}
            />
            <Area type="monotone" dataKey="value" stroke={C.neon} fill="url(#freedomGrad)" strokeWidth={2.5} />
            <Line type="monotone" dataKey="target" stroke={C.gold} strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {hasValidTarget && (
        <AIModuleAssistant
          buttonLabel={t.aiAnalyzeFreedom}
          module="freedom"
          data={{ expenses, target, wealth, missing, invest, ratePct: annualRate * 100, years, remMonths }}
        />
      )}
    </Glass>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MÓDULO 14: Gamificação — Níveis, XP e Conquistas
// ═══════════════════════════════════════════════════════════════════════════
function getLevels(t) {
  return [
    { xp: 0, icon: "🥉", label: t.levelBronze, color: "#B08D57" },
    { xp: 50, icon: "🥈", label: t.levelSilver, color: "#C0C0C0" },
    { xp: 150, icon: "🥇", label: t.levelGold, color: "#D4AF37" },
    { xp: 350, icon: "💎", label: t.levelDiamond, color: "#60A5FA" },
  ];
}

function getLevel(xp, t) {
  const levels = getLevels(t);
  let current = levels[0];
  for (const l of levels) if (xp >= l.xp) current = l;
  const idx = levels.indexOf(current);
  const next = levels[idx + 1] || null;
  return { current, next, idx, levels };
}

function GamificationPanel({ xp, log }) {
  const C = useTheme();
  const { t } = useLang();
  const { current, next, levels } = getLevel(xp, t);
  const pctToNext = next ? ((xp - current.xp) / (next.xp - current.xp)) * 100 : 100;

  return (
    <Glass glow style={{ padding: 36, marginBottom: 24 }}>
      <SectionLabel icon="🏆">{t.yourProgress}</SectionLabel>

      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 28, flexWrap: "wrap" }}>
        <div style={{
          fontSize: 56, width: 88, height: 88, borderRadius: "50%",
          background: `${current.color}15`, border: `2px solid ${current.color}50`,
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 0 30px ${current.color}40`
        }}>{current.icon}</div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1.5 }}>{t.currentLevel}</div>
          <div style={{ color: current.color, fontSize: 24, fontWeight: 900, marginBottom: 8 }}>{current.label}</div>
          {next ? (
            <>
              <div style={{ background: C.glassStrong, borderRadius: 50, height: 10, overflow: "hidden", marginBottom: 6 }}>
                <div style={{ width: `${pctToNext}%`, height: "100%", background: `linear-gradient(90deg, ${current.color}, ${next.color})`, borderRadius: 50, transition: "width 0.6s" }} />
              </div>
              <div style={{ color: C.muted, fontSize: 12 }}>{xp} XP · {t.missingXp} {next.xp - xp} {t.xpFor} {next.icon} {next.label}</div>
            </>
          ) : (
            <div style={{ color: C.muted, fontSize: 12 }}>{xp} XP · {t.maxLevelReached}</div>
          )}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 24 }}>
        {levels.map(l => {
          const unlocked = xp >= l.xp;
          return (
            <div key={l.label} style={{
              background: unlocked ? `${l.color}10` : C.glassStrong,
              border: `1px solid ${unlocked ? l.color + "50" : C.glassBorder}`,
              borderRadius: 14, padding: "16px 12px", textAlign: "center",
              opacity: unlocked ? 1 : 0.4
            }}>
              <div style={{ fontSize: 28, marginBottom: 6 }}>{l.icon}</div>
              <div style={{ color: unlocked ? l.color : C.muted, fontSize: 12, fontWeight: 700 }}>{l.label}</div>
              <div style={{ color: C.muted, fontSize: 10, marginTop: 4 }}>{l.xp} XP</div>
            </div>
          );
        })}
      </div>

      {log.length > 0 && (
        <>
          <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1.5, marginBottom: 12 }}>{t.recentActivity}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 180, overflowY: "auto" }}>
            {log.slice().reverse().map((entry, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                background: C.glassStrong, borderRadius: 10, padding: "10px 16px",
                border: `1px solid ${C.glassBorder}`
              }}>
                <span style={{ color: C.ice, fontSize: 13 }}>{entry.action}</span>
                <span style={{ color: C.neon, fontSize: 13, fontWeight: 700 }}>+{entry.xp} XP</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Glass>
  );
}
// ═══════════════════════════════════════════════════════════════════════════
// TAB RAIL — horizontally scrollable nav with a sliding active-tab indicator
// and edge fades that hint there's more to scroll to. The fades aren't
// static decoration: they track real scroll position and disappear once
// there's nothing left to reveal on that side.
// ═══════════════════════════════════════════════════════════════════════════
function TabRail({ navItems, tab, goToTab, t, C }) {
  const scrollRef = useRef(null);
  const btnRefs = useRef({});
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });
  const [edges, setEdges] = useState({ left: false, right: false });
  const hintPlayedRef = useRef(false);

  const measurePill = () => {
    const rail = scrollRef.current;
    const btn = btnRefs.current[tab];
    if (!rail || !btn) return;
    setPill({
      left: btn.offsetLeft - rail.scrollLeft,
      width: btn.offsetWidth,
      ready: true,
    });
  };

  const measureEdges = () => {
    const rail = scrollRef.current;
    if (!rail) return;
    const max = rail.scrollWidth - rail.clientWidth;
    setEdges({
      left: rail.scrollLeft > 4,
      right: rail.scrollLeft < max - 4,
    });
  };

  useEffect(() => {
    measurePill();
    measureEdges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    measureEdges();
    const rail = scrollRef.current;
    if (!rail) return;
    const onScroll = () => { measurePill(); measureEdges(); };
    rail.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // One-time "swipe hint": if there's actually more content than fits,
    // nudge the rail a few pixels and ease it back. A short, physical motion
    // reads as "this scrolls" far more reliably than a static arrow ever does —
    // people notice movement, not hints. Runs once, after layout settles, and
    // respects reduced-motion preferences.
    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canScroll = rail.scrollWidth - rail.clientWidth > 8;
    let t1 = null;
    let t2 = null;
    if (!hintPlayedRef.current && canScroll && !prefersReducedMotion) {
      hintPlayedRef.current = true;
      t1 = setTimeout(() => {
        if (!scrollRef.current) return;
        scrollRef.current.scrollTo({ left: 36, behavior: "smooth" });
        t2 = setTimeout(() => {
          if (!scrollRef.current) return;
          scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
        }, 480);
      }, 650);
    }

    return () => {
      if (t1) clearTimeout(t1);
      if (t2) clearTimeout(t2);
      rail.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When the active tab changes via click, keep it scrolled into view.
  const handleSelect = (k) => {
    goToTab(k);
    const btn = btnRefs.current[k];
    if (btn && btn.scrollIntoView) {
      btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }
  };

  return (
    <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
      <div
        ref={scrollRef}
        role="tablist"
        aria-label={t.appName1 + " " + t.appName2}
        style={{
          display: "flex", gap: 4, overflowX: "auto", position: "relative",
          scrollbarWidth: "none", WebkitOverflowScrolling: "touch",
        }}
        className="lvos-tabrail"
      >
        {/* Sliding active-tab pill, positioned behind the buttons */}
        <div aria-hidden="true" style={{
          position: "absolute", top: 0, bottom: 0, left: 0,
          width: pill.width, height: "100%",
          transform: `translateX(${pill.left}px)`,
          background: `${C.emerald}18`,
          border: `1px solid ${C.emerald}60`,
          borderRadius: 10,
          transition: pill.ready ? "transform 0.35s cubic-bezier(.4,0,.2,1), width 0.35s cubic-bezier(.4,0,.2,1)" : "none",
          opacity: pill.ready ? 1 : 0,
          pointerEvents: "none",
        }} />

        {navItems.map(([k, l, icon]) => (
          <button
            key={k}
            ref={(el) => { btnRefs.current[k] = el; }}
            onClick={() => handleSelect(k)}
            role="tab"
            aria-selected={tab === k}
            aria-current={tab === k ? "page" : undefined}
            style={{
              background: "transparent",
              border: "1px solid transparent",
              color: tab === k ? C.neon : C.muted,
              borderRadius: 10, padding: "7px 12px", cursor: "pointer",
              fontSize: 12.5, fontWeight: tab === k ? 700 : 500,
              transition: "color 0.25s",
              whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 6,
              position: "relative", zIndex: 1,
            }}>
            <span aria-hidden="true">{icon}</span>{l}
          </button>
        ))}
      </div>

      {/* Edge fades + arrow chips: only visible while there's more to reveal on that side */}
      <div aria-hidden="true" style={{
        position: "absolute", top: 0, bottom: 0, left: 0, width: 34,
        background: `linear-gradient(90deg, ${C.navBg}, transparent)`,
        opacity: edges.left ? 1 : 0, transition: "opacity 0.25s",
        display: "flex", alignItems: "center", pointerEvents: "none",
      }}>
        <span style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          width: 20, height: 20, borderRadius: "50%",
          background: C.glassStrong, border: `1px solid ${C.glassBorder}`,
          color: C.neon, fontSize: 12, lineHeight: 1,
          animation: edges.left ? "lvos-nudge-left 1.8s ease-in-out infinite" : "none",
        }}>‹</span>
      </div>
      <div aria-hidden="true" style={{
        position: "absolute", top: 0, bottom: 0, right: 0, width: 34,
        background: `linear-gradient(270deg, ${C.navBg}, transparent)`,
        opacity: edges.right ? 1 : 0, transition: "opacity 0.25s",
        display: "flex", alignItems: "center", justifyContent: "flex-end", pointerEvents: "none",
      }}>
        <span style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          width: 20, height: 20, borderRadius: "50%",
          background: C.glassStrong, border: `1px solid ${C.glassBorder}`,
          color: C.neon, fontSize: 12, lineHeight: 1,
          animation: edges.right ? "lvos-nudge-right 1.8s ease-in-out infinite" : "none",
        }}>›</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════
function AppInner() {
  const C = useTheme();
  const { t, lang } = useLang();
  const { fmt, fmtNum } = useFmt();

  const [salary, setSalary] = useState("5000");
  const [hoursDay, setHoursDay] = useState("8");
  const [daysMonth, setDaysMonth] = useState("22");
  const [productName, setProductName] = useState("iPhone 16 Pro Max");
  const [productPrice, setProductPrice] = useState("12000");
  const [calculated, setCalculated] = useState(false);
  const [calcError, setCalcError] = useState(false);
  const [results, setResults] = useState(null);
  const [tab, setTab] = useState("calculator");
  const [xp, setXp] = useState(0);
  // xpLog stores translation-independent keys; we render translated text at display time
  const [xpLog, setXpLog] = useState([]); // { type: "explore"|"calculate", payload, xpAmount }
  const [visitedTabs, setVisitedTabs] = useState(new Set(["calculator"]));
  const resultsRef = useRef(null);

  const gainXp = (amount, entry) => {
    setXp(x => x + amount);
    setXpLog(log => [...log, { xpAmount: amount, ...entry }]);
  };

  const navItems = [
    ["calculator", t.navCalculator, "🧮"],
    ["reality", t.navReality, "💥"],
    ["invest", t.navInvest, "📈"],
    ["timeline", t.navTimeline, "🧭"],
    ["compare", t.navCompare, "⚖️"],
    ["dream", t.navDream, "🌟"],
    ["couple", t.navCouple, "💞"],
    ["freedom", t.navFreedom, "🗽"],
    ["progress", t.navProgress, "🏆"],
  ];

  const goToTab = (k) => {
    setTab(k);
    if (!visitedTabs.has(k)) {
      setVisitedTabs(prev => new Set(prev).add(k));
      const navLabel = navItems.find(n => n[0] === k)?.[1] || k;
      gainXp(10, { type: "explore", payload: navLabel });
    }
  };

  const calculate = () => {
    const s = parseFloat(salary);
    const hd = parseFloat(hoursDay);
    const dm = parseFloat(daysMonth);
    const pp = parseFloat(productPrice);
    const valid = [s, hd, dm, pp].every(Number.isFinite) && s > 0 && pp > 0 && hd > 0 && hd <= 24 && dm > 0 && dm <= 31;
    if (!valid) { setCalcError(true); return; }
    setCalcError(false);
    const salaryHour = s / (hd * dm);
    const salaryMin = salaryHour / 60;
    const hoursNeeded = pp / salaryHour;
    const daysNeeded = hoursNeeded / hd;
    const monthsNeeded = daysNeeded / dm;
    const pctSalary = (pp / s) * 100;
    const minsNeeded = hoursNeeded * 60;
    setResults({ salaryHour, salaryMin, hoursNeeded, daysNeeded, monthsNeeded, pctSalary, minsNeeded, salary: s, pp, hd, dm });
    setCalculated(true);
    gainXp(15, { type: "calculate", payload: productName });
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };

  // Translate log entries live, based on current language
  const translatedLog = xpLog.map(entry => ({
    xp: entry.xpAmount,
    action: entry.type === "explore"
      ? `${t.actionExplored} ${entry.payload}`
      : `${t.actionCalculated} ${entry.payload}`,
  }));

  // Same bounds as calculate(): anything out of range yields 0 instead of
  // Infinity/negative values leaking into Compare and Dreams.
  const salaryHourGlobal = (() => {
    const s = parseFloat(salary), hd = parseFloat(hoursDay), dm = parseFloat(daysMonth);
    if (!(s > 0 && hd > 0 && hd <= 24 && dm > 0 && dm <= 31)) return 0;
    return s / (hd * dm);
  })();
  const { current: currentLevel } = getLevel(xp, t);

  return (
    <div style={{
      minHeight: "100vh", position: "relative", overflow: "hidden",
      background: C.name === "dark"
        ? `radial-gradient(ellipse 80% 50% at 50% -10%, rgba(16,185,129,0.15), transparent),
           radial-gradient(ellipse 60% 40% at 90% 90%, rgba(212,175,55,0.08), transparent), ${C.bg}`
        : `radial-gradient(ellipse 80% 50% at 50% -10%, rgba(16,185,129,0.10), transparent),
           radial-gradient(ellipse 60% 40% at 90% 90%, rgba(184,134,11,0.06), transparent), ${C.bg}`,
      color: C.ice, fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      transition: "background 0.4s ease, color 0.4s ease",
    }}>
      <style>{`
        * { box-sizing: border-box; }
        input[type=number]::-webkit-outer-spin-button, input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes float { 0% { transform: translateY(0) translateX(0); } 50% { transform: translateY(-30px) translateX(15px); } 100% { transform: translateY(0) translateX(0); } }
        @keyframes lvos-nudge-left { 0%, 100% { transform: translateX(0); opacity: 0.75; } 50% { transform: translateX(-3px); opacity: 1; } }
        @keyframes lvos-nudge-right { 0%, 100% { transform: translateX(0); opacity: 0.75; } 50% { transform: translateX(3px); opacity: 1; } }
        .lvos-tabrail::-webkit-scrollbar { display: none; }
        ::selection { background: ${C.emerald}40; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.glassBorder}; border-radius: 3px; }
        @media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; } }
        @media (max-width: 700px) { .lvos-brand-text { display: none; } }
      `}</style>

      <ParticleField />

      {/* NAV */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: C.navBg, backdropFilter: "blur(20px)",
        borderBottom: `1px solid ${C.glassBorder}`, padding: "0 24px"
      }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64, gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <span style={{ fontSize: 22 }}>💎</span>
            <span className="lvos-brand-text" style={{ fontWeight: 900, fontSize: 15, letterSpacing: -0.3 }}>
              <span style={{ color: C.neon }}>{t.appName1}</span>
              <span style={{ color: C.ice }}> {t.appName2} </span>
              <span style={{ color: C.gold }}>{t.appName3}</span>
            </span>
          </div>

          <TabRail navItems={navItems} tab={tab} goToTab={goToTab} t={t} C={C} />

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <LanguageSwitcher />
            <ThemeSwitcher />
            <button
              onClick={() => goToTab("progress")}
              aria-label={`${t.progressTitle}: ${xp} XP, ${currentLevel.label}`}
              style={{
              display: "flex", alignItems: "center", gap: 6,
              background: `${currentLevel.color}12`, border: `1px solid ${currentLevel.color}40`,
              borderRadius: 50, padding: "6px 12px", cursor: "pointer"
            }}>
              <span aria-hidden="true" style={{ fontSize: 14 }}>{currentLevel.icon}</span>
              <span style={{ color: currentLevel.color, fontSize: 12, fontWeight: 700 }}>{xp} XP</span>
            </button>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 24px 80px", position: "relative", zIndex: 1 }}>

        {tab === "calculator" && (
          <>
            <div style={{ textAlign: "center", padding: "72px 0 48px" }}>
              <div style={{
                display: "inline-block", background: `${C.emerald}15`,
                border: `1px solid ${C.emerald}40`, borderRadius: 50,
                padding: "6px 20px", marginBottom: 28, fontSize: 11,
                color: C.neon, letterSpacing: 2
              }}>
                {t.tagline}
              </div>
              <h1
                style={{
                fontSize: "clamp(34px, 5.5vw, 60px)", fontWeight: 900,
                lineHeight: 1.12, margin: "0 0 20px", letterSpacing: -1.5,
                // Solid color only. A WebkitBackgroundClip:"text" gradient was used
                // here before, but it's unreliable across browsers/WebViews when the
                // gradient is recomputed on theme change — it can leave the text with
                // WebkitTextFillColor: transparent but no correctly painted background
                // behind it, making the whole title invisible, and that broken paint
                // state can persist even after switching back. A solid, theme-aware
                // color has zero risk of that failure mode and is just as legible.
                color: C.ice,
                whiteSpace: "pre-line",
              }}>
                {t.heroTitle}
              </h1>
              <p style={{ color: C.muted, fontSize: 17, margin: "0 auto 8px", lineHeight: 1.6, maxWidth: 560 }}>
                {t.heroSubtitle}
              </p>
            </div>

            <Glass glow style={{ padding: 40, marginBottom: 24 }}>
              <SectionLabel icon="📊">{t.yourData}</SectionLabel>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20, marginBottom: 32 }}>
                <Field label={t.monthlySalary} prefix={LANGS[lang].currencySymbol} value={salary} onChange={setSalary} type="number" />
                <Field label={t.hoursPerDay} value={hoursDay} onChange={setHoursDay} type="number" />
                <Field label={t.daysPerMonth} value={daysMonth} onChange={setDaysMonth} type="number" />
              </div>
              <div style={{ height: 1, background: C.glassBorder, marginBottom: 32 }} />
              <SectionLabel icon="🛍️">{t.theProduct}</SectionLabel>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20, marginBottom: 32 }}>
                <Field label={t.productName} value={productName} onChange={setProductName} />
                <Field label={t.price} prefix={LANGS[lang].currencySymbol} value={productPrice} onChange={setProductPrice} type="number" />
              </div>
              <button onClick={calculate} style={{
                width: "100%", padding: "20px 32px",
                background: `linear-gradient(135deg, #064E3B, ${C.neon})`,
                border: "none", borderRadius: 16, cursor: "pointer",
                color: "#06140d", fontSize: 18, fontWeight: 800, letterSpacing: 0.5,
                boxShadow: `0 0 40px ${C.glow}`,
              }}>
                ⚡ {t.calculateBtn}
              </button>
              {calcError && (
                <div role="alert" style={{ marginTop: 14, color: C.danger, fontSize: 14, textAlign: "center", lineHeight: 1.5 }}>
                  {t.calcInvalid}
                </div>
              )}
            </Glass>

            {calculated && results && (
              <div ref={resultsRef} style={{ animation: "fadeIn 0.6s ease" }}>
                <PriceInLife results={results} productName={productName} />

                <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center", marginBottom: 20 }}>
                  <Glass style={{ padding: "20px 28px", display: "flex", gap: 20, flex: 1, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1.5 }}>{t.perHour.toUpperCase()}</div>
                      <div style={{ color: C.neon, fontSize: 22, fontWeight: 900 }}>{fmt(results.salaryHour)}</div>
                    </div>
                    <div style={{ width: 1, background: C.glassBorder }} />
                    <div>
                      <div style={{ color: C.muted, fontSize: 11, letterSpacing: 1.5 }}>{t.perMinute.toUpperCase()}</div>
                      <div style={{ color: C.neon, fontSize: 22, fontWeight: 900 }}>{fmt(results.salaryMin)}</div>
                    </div>
                  </Glass>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginBottom: 20 }}>
                  <ResultCard icon="📅" label={t.daysOfWork} value={`${fmtNum(results.daysNeeded)} ${t.days}`} color={C.gold} delay={0} />
                  <ResultCard icon="💰" label={t.salaryImpact} value={`${fmtNum(results.pctSalary, 0)}%`} color={results.pctSalary > 80 ? C.danger : C.neon} delay={120} />
                  <ResultCard icon="🗓️" label={t.monthsNeeded} value={`${fmtNum(results.monthsNeeded)} ${t.months}`} color="#60A5FA" delay={240} />
                </div>

                <Glass style={{ padding: 28, marginBottom: 20 }}>
                  <SectionLabel icon="📐">{t.lifeVisualization}</SectionLabel>
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ color: C.ice, fontSize: 14 }}>{t.monthlySalaryLabel}</span>
                      <span style={{ color: C.neon, fontWeight: 700 }}>{fmt(results.salary)}</span>
                    </div>
                    <div style={{ background: C.glassStrong, borderRadius: 50, height: 14, overflow: "hidden" }}>
                      <div style={{ width: "100%", height: "100%", background: `linear-gradient(90deg, #064E3B, ${C.neon})`, borderRadius: 50 }} />
                    </div>
                  </div>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ color: C.ice, fontSize: 14 }}>{productName}</span>
                      <span style={{ color: C.gold, fontWeight: 700 }}>{fmt(results.pp)}</span>
                    </div>
                    <div style={{ background: C.glassStrong, borderRadius: 50, height: 14, overflow: "hidden" }}>
                      <div style={{
                        width: `${Math.min(results.pctSalary, 100)}%`, height: "100%",
                        background: `linear-gradient(90deg, #7C3AED, ${C.gold})`,
                        borderRadius: 50, transition: "width 1.2s cubic-bezier(.4,0,.2,1)"
                      }} />
                    </div>
                  </div>
                </Glass>

                <AIAssistant
                  salary={results.salary} product={results.pp} productName={productName}
                  hours={results.hoursNeeded} pct={results.pctSalary}
                />
              </div>
            )}
          </>
        )}

        {tab === "reality" && (
          <div style={{ paddingTop: 56 }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h2 style={{ fontSize: 36, fontWeight: 900, margin: "0 0 10px" }}>{t.realityShockTitle}</h2>
              <p style={{ color: C.muted }}>{t.realityShockDesc}</p>
            </div>
            <RealityShock />
          </div>
        )}

        {tab === "invest" && (
          <div style={{ paddingTop: 56 }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h2 style={{ fontSize: 36, fontWeight: 900, margin: "0 0 10px" }}>{t.investTitle}</h2>
              <p style={{ color: C.muted }}>{t.investDesc}</p>
            </div>
            <InvestmentProjection />
          </div>
        )}

        {tab === "timeline" && (
          <div style={{ paddingTop: 56 }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h2 style={{ fontSize: 36, fontWeight: 900, margin: "0 0 10px" }}>{t.timelineTitle}</h2>
              <p style={{ color: C.muted }}>{t.timelineDesc}</p>
            </div>
            <LifeTimeline results={results} productName={productName} />
          </div>
        )}

        {tab === "compare" && (
          <div style={{ paddingTop: 56 }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h2 style={{ fontSize: 36, fontWeight: 900, margin: "0 0 10px" }}>{t.compareTitle}</h2>
              <p style={{ color: C.muted }}>{t.compareDesc}</p>
            </div>
            <CompareMode salaryHour={salaryHourGlobal} />
          </div>
        )}

        {tab === "dream" && (
          <div style={{ paddingTop: 56 }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h2 style={{ fontSize: 36, fontWeight: 900, margin: "0 0 10px" }}>{t.dreamTitle}</h2>
              <p style={{ color: C.muted }}>{t.dreamDesc}</p>
            </div>
            <DreamMode salaryHour={salaryHourGlobal} hoursDay={parseFloat(hoursDay) || 8} daysMonth={parseFloat(daysMonth) || 22} />
          </div>
        )}

        {tab === "couple" && (
          <div style={{ paddingTop: 56 }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h2 style={{ fontSize: 36, fontWeight: 900, margin: "0 0 10px" }}>{t.coupleTitle}</h2>
              <p style={{ color: C.muted }}>{t.coupleDesc}</p>
            </div>
            <CoupleMode initialSalary={salary} />
          </div>
        )}

        {tab === "freedom" && (
          <div style={{ paddingTop: 56 }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h2 style={{ fontSize: 36, fontWeight: 900, margin: "0 0 10px" }}>{t.freedomTitle}</h2>
              <p style={{ color: C.muted }}>{t.freedomDesc}</p>
            </div>
            <FinancialFreedom initialSalary={salary} />
          </div>
        )}

        {tab === "progress" && (
          <div style={{ paddingTop: 56 }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h2 style={{ fontSize: 36, fontWeight: 900, margin: "0 0 10px" }}>{t.progressTitle}</h2>
              <p style={{ color: C.muted }}>{t.progressDesc}</p>
            </div>
            <GamificationPanel xp={xp} log={translatedLog} />
          </div>
        )}
      </div>

      <div style={{
        borderTop: `1px solid ${C.glassBorder}`, padding: "24px 0", textAlign: "center",
        color: C.muted, fontSize: 12, letterSpacing: 0.5, position: "relative", zIndex: 1
      }}>
        💎 {t.appName1} {t.appName2} {t.appName3} · {t.footer} · {new Date().getFullYear()}
      </div>
    </div>
  );
}

// ─── Switchers ────────────────────────────────────────────────────────────────
function LanguageSwitcher() {
  const C = useTheme();
  const { lang, t } = useLang();
  const { setLang } = useContext(LangSetterContext);
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(o => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.language}: ${LANGS[lang].label}`}
        style={{
          display: "flex", alignItems: "center", gap: 6,
          background: C.glassStrong, border: `1px solid ${C.glassBorder}`,
          borderRadius: 50, padding: "6px 10px", cursor: "pointer", fontSize: 14
        }}>
        <span aria-hidden="true">{LANGS[lang].flag}</span>
      </button>
      {open && (
        <div role="listbox" style={{
          position: "absolute", top: "calc(100% + 8px)", right: 0,
          background: C.bgSoft, border: `1px solid ${C.glassBorder}`,
          borderRadius: 14, padding: 6, display: "flex", flexDirection: "column",
          gap: 2, zIndex: 200, minWidth: 120, boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
        }}>
          {Object.entries(LANGS).map(([code, info]) => (
            <button
              key={code}
              role="option"
              aria-selected={lang === code}
              onClick={() => { setLang(code); setOpen(false); }}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                background: lang === code ? `${C.emerald}15` : "transparent",
                border: "none", borderRadius: 10, padding: "8px 12px",
                cursor: "pointer", color: C.ice, fontSize: 13, fontWeight: lang === code ? 700 : 500,
                textAlign: "left"
              }}>
              <span aria-hidden="true" style={{ fontSize: 16 }}>{info.flag}</span> {info.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ThemeSwitcher() {
  const C = useTheme();
  const { t } = useLang();
  const { setThemeName } = useContext(ThemeSetterContext);
  const isDark = C.name === "dark";
  return (
    <button
      onClick={() => setThemeName(isDark ? "light" : "dark")}
      aria-label={isDark ? t.switchToLight : t.switchToDark}
      style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      width: 34, height: 34,
      background: C.glassStrong, border: `1px solid ${C.glassBorder}`,
      borderRadius: 50, cursor: "pointer", fontSize: 15
    }}>
      <span aria-hidden="true">{isDark ? "🌙" : "☀️"}</span>
    </button>
  );
}

export default function App() {
  const [themeName, setThemeName] = useState("dark");
  const [lang, setLang] = useState("pt");

  const theme = THEMES[themeName];
  const langValue = { lang, t: DICT[lang], langInfo: LANGS[lang] };

  return (
    <ThemeContext.Provider value={theme}>
      <ThemeSetterContext.Provider value={{ setThemeName }}>
        <LangContext.Provider value={langValue}>
          <LangSetterContext.Provider value={{ setLang }}>
            <ErrorBoundary>
              <AppInner />
            </ErrorBoundary>
          </LangSetterContext.Provider>
        </LangContext.Provider>
      </ThemeSetterContext.Provider>
    </ThemeContext.Provider>
  );
}
