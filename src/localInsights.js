// Free, unlimited, offline analyses for every assistant.
// Runs entirely in the browser: no API, no cost, no rate limit.
// Returns the same shapes the AI returns, so the UI renders both the same way:
//   purchase → { classificacao, emoji, risco, estrategias[], economia }
//   others   → { headline, body, bullets?[] }

const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

// Months to reach `target` from `start`, investing `monthly` at `ratePct`/year. null if > 80 years.
function monthsTo(target, start, monthly, ratePct) {
  const r = Math.pow(1 + Math.max(ratePct, 0) / 100, 1 / 12) - 1;
  let w = start;
  for (let m = 0; m <= 960; m++) {
    if (w >= target) return m;
    w = w * (1 + r) + monthly;
  }
  return null;
}
const fv = (monthly, ratePct, months) => {
  const r = Math.pow(1 + Math.max(ratePct, 0) / 100, 1 / 12) - 1;
  return r === 0 ? monthly * months : monthly * ((Math.pow(1 + r, months) - 1) / r);
};

const TXT = {
  pt: {
    risk: (h, p) => `Esse item custa ${h} horas de trabalho, ou ${p}% do seu salário mensal.`,
    riskTail: ["Cabe com folga no orçamento.", "Pesa no mês: vale planejar antes.", "Compromete mais de metade do salário: o risco de aperto ou dívida é alto.", "Custa mais que um salário inteiro: comprar agora quase sempre significa parcelar ou se endividar."],
    strat: [
      ["Pague à vista se já tiver o valor guardado", "Compare preços antes de fechar"],
      (perMonth, months) => [`Guarde ${perMonth} por mês durante ${months} meses`, "Espere 30 dias antes de decidir"],
      ["Monte uma reserva de emergência antes", "Considere um modelo mais barato ou usado"],
    ],
    save: (tenPct, months) => `Separando 10% do salário (${tenPct}) todo mês, você junta o valor em ${months} meses, sem juros de parcelamento.`,
    noExpenses: ["Nenhum gasto ativo", "Ative ou adicione gastos para ver qual cortar primeiro."],
    cutHead: (name) => `Comece cortando ${name}`,
    cutBody: (name, m, ten, half) => `${name} é o maior gasto da lista: ${m} por mês, ou ${ten} em 10 anos. Só reduzir pela metade já libera ${half} nesse período.`,
    cutBullets: (m, inv) => [`Reduza pela metade antes de eliminar de vez`, `Investindo ${m} por mês a 8% ao ano, você teria cerca de ${inv} em 10 anos`],
    investNone: ["Defina um aporte mensal", "Coloque um valor por mês para ver a projeção."],
    investHead: ["Premissa conservadora e realista", "Taxa possível, mas exige mais risco", "Taxa otimista demais para planejar"],
    investBody: (m, r, f10, f20, paid) => `Com ${m} por mês a ${r}% ao ano, você teria ${f10} em 10 anos e ${f20} em 20. Desse total, ${paid} saem do seu bolso e o resto são juros.`,
    investBullets: (more, low, lowRate) => [`Aumentando o aporte em 10%, chegaria a cerca de ${more} em 20 anos`, `No cenário pessimista (${lowRate}% ao ano), seriam ${low} em 20 anos`],
    timeHead: ["Impacto pequeno na sua vida produtiva", "Impacto relevante no seu tempo", "Uma fatia grande da sua vida produtiva"],
    timeBody: (name, months, age, pct, left) => `${name} custa ${months} meses de trabalho. Aos ${age} anos, isso é ${pct}% dos ${left} anos produtivos que restam até os 65. Pergunte-se se ele vale esse pedaço da sua vida.`,
    cmpHead: (name) => `${name} custa menos horas de vida`,
    cmpBody: (cheap, h, diff, days, exp) => `${cheap} custa ${h} horas de trabalho, ${diff} horas a menos que ${exp}. Isso equivale a ${days} dias úteis. Se os dois atendem ao que você precisa, a diferença é tempo livre de volta.`,
    cmpNeed: ["Informe seu salário na Calculadora", "Sem o valor da sua hora não dá para comparar em tempo de vida."],
    dreamHead: (name) => `Comece por ${name}`,
    dreamBody: (months, order) => `É o sonho mais rápido de conquistar: ${months} meses de trabalho. Uma vitória cedo dá motivação para os próximos. Ordem sugerida, do mais rápido ao mais longo: ${order}.`,
    coupleNone: ["Informe as rendas", "Coloque a renda de cada um para ver uma divisão justa."],
    coupleHead: (a, b) => `Divisão proporcional: ${a}% / ${b}%`,
    coupleBody: (na, pa, nb, pb) => `${na} ganha ${pa}% da renda do casal e ${nb}, ${pb}%. Dividindo cada objetivo nessa proporção, o esforço em horas de trabalho fica igual para os dois.`,
    coupleGoal: (g, na, va, nb, vb) => `${g}: ${na} ${va}, ${nb} ${vb}`,
    freeHead: ["Ritmo forte rumo à liberdade", "Ritmo possível, dá para acelerar", "Ritmo lento para a meta", "Nesse ritmo, a meta fica fora de alcance"],
    freeBody: (target, missing, inv, r, time) => `Sua meta é ${target} (25 vezes o gasto anual). Faltam ${missing}. Investindo ${inv} por mês a ${r}% ao ano, ${time}.`,
    freeTime: (y, m) => `você chega lá em ${y} anos e ${m} meses`,
    freeNever: "a meta levaria mais de 80 anos",
    freeB1: (inv, t) => `Investindo ${inv} por mês: ${t}`,
    freeB2: (t) => `Cortando 10% dos gastos mensais: ${t}`,
    yrs: (y) => (y === null ? "mais de 80 anos" : `${y} anos`),
  },
  en: {
    risk: (h, p) => `This item costs ${h} hours of work, or ${p}% of your monthly salary.`,
    riskTail: ["It fits comfortably in your budget.", "It weighs on the month: worth planning first.", "It takes more than half your salary: high risk of a squeeze or debt.", "It costs more than a full month's salary: buying now almost always means installments or debt."],
    strat: [
      ["Pay in full if you already have it saved", "Compare prices before buying"],
      (perMonth, months) => [`Save ${perMonth} a month for ${months} months`, "Wait 30 days before deciding"],
      ["Build an emergency fund first", "Consider a cheaper or used model"],
    ],
    save: (tenPct, months) => `Setting aside 10% of your salary (${tenPct}) each month, you'd have it in ${months} months, with no installment interest.`,
    noExpenses: ["No active expenses", "Turn on or add expenses to see which to cut first."],
    cutHead: (name) => `Start by cutting ${name}`,
    cutBody: (name, m, ten, half) => `${name} is your biggest expense: ${m} a month, or ${ten} over 10 years. Just halving it frees up ${half} in that time.`,
    cutBullets: (m, inv) => [`Halve it before cutting it entirely`, `Investing ${m} a month at 8% a year would grow to about ${inv} in 10 years`],
    investNone: ["Set a monthly contribution", "Enter a monthly amount to see the projection."],
    investHead: ["Conservative, realistic assumption", "Possible rate, but it takes more risk", "Too optimistic a rate to plan on"],
    investBody: (m, r, f10, f20, paid) => `With ${m} a month at ${r}% a year, you'd have ${f10} in 10 years and ${f20} in 20. Of that, ${paid} comes from your pocket and the rest is interest.`,
    investBullets: (more, low, lowRate) => [`Raising the contribution by 10% gets you about ${more} in 20 years`, `In a pessimistic case (${lowRate}% a year), it'd be ${low} in 20 years`],
    timeHead: ["Small impact on your working life", "A meaningful share of your time", "A large slice of your working life"],
    timeBody: (name, months, age, pct, left) => `${name} costs ${months} months of work. At ${age}, that's ${pct}% of the ${left} working years left until 65. Ask yourself if it's worth that piece of your life.`,
    cmpHead: (name) => `${name} costs fewer hours of life`,
    cmpBody: (cheap, h, diff, days, exp) => `${cheap} costs ${h} hours of work, ${diff} fewer than ${exp}. That's ${days} working days. If both meet your needs, the difference is free time back.`,
    cmpNeed: ["Enter your salary in the Calculator", "Without your hourly value we can't compare in hours of life."],
    dreamHead: (name) => `Start with ${name}`,
    dreamBody: (months, order) => `It's the quickest dream to reach: ${months} months of work. An early win builds momentum for the rest. Suggested order, fastest to longest: ${order}.`,
    coupleNone: ["Enter both incomes", "Add each person's income to see a fair split."],
    coupleHead: (a, b) => `Proportional split: ${a}% / ${b}%`,
    coupleBody: (na, pa, nb, pb) => `${na} earns ${pa}% of the couple's income and ${nb}, ${pb}%. Splitting each goal in that proportion means equal effort in work hours for both.`,
    coupleGoal: (g, na, va, nb, vb) => `${g}: ${na} ${va}, ${nb} ${vb}`,
    freeHead: ["Strong pace toward freedom", "Workable pace, room to speed up", "Slow pace for this goal", "At this pace, the goal is out of reach"],
    freeBody: (target, missing, inv, r, time) => `Your target is ${target} (25 times annual expenses). ${missing} to go. Investing ${inv} a month at ${r}% a year, ${time}.`,
    freeTime: (y, m) => `you get there in ${y} years and ${m} months`,
    freeNever: "it would take more than 80 years",
    freeB1: (inv, t) => `Investing ${inv} a month: ${t}`,
    freeB2: (t) => `Cutting monthly expenses by 10%: ${t}`,
    yrs: (y) => (y === null ? "over 80 years" : `${y} years`),
  },
  es: {
    risk: (h, p) => `Este artículo cuesta ${h} horas de trabajo, o el ${p}% de tu salario mensual.`,
    riskTail: ["Cabe con holgura en tu presupuesto.", "Pesa en el mes: conviene planificar antes.", "Compromete más de la mitad del salario: alto riesgo de apuro o deuda.", "Cuesta más que un salario entero: comprarlo ahora casi siempre implica cuotas o deudas."],
    strat: [
      ["Paga al contado si ya tienes el dinero ahorrado", "Compara precios antes de comprar"],
      (perMonth, months) => [`Ahorra ${perMonth} al mes durante ${months} meses`, "Espera 30 días antes de decidir"],
      ["Arma un fondo de emergencia primero", "Considera un modelo más barato o usado"],
    ],
    save: (tenPct, months) => `Apartando el 10% del salario (${tenPct}) cada mes, lo juntas en ${months} meses, sin intereses de cuotas.`,
    noExpenses: ["Ningún gasto activo", "Activa o añade gastos para ver cuál recortar primero."],
    cutHead: (name) => `Empieza recortando ${name}`,
    cutBody: (name, m, ten, half) => `${name} es tu mayor gasto: ${m} al mes, o ${ten} en 10 años. Solo reducirlo a la mitad libera ${half} en ese tiempo.`,
    cutBullets: (m, inv) => [`Redúcelo a la mitad antes de eliminarlo`, `Invirtiendo ${m} al mes al 8% anual tendrías unos ${inv} en 10 años`],
    investNone: ["Define un aporte mensual", "Introduce un monto mensual para ver la proyección."],
    investHead: ["Supuesto conservador y realista", "Tasa posible, pero exige más riesgo", "Tasa demasiado optimista para planificar"],
    investBody: (m, r, f10, f20, paid) => `Con ${m} al mes al ${r}% anual tendrías ${f10} en 10 años y ${f20} en 20. De ese total, ${paid} salen de tu bolsillo y el resto son intereses.`,
    investBullets: (more, low, lowRate) => [`Subiendo el aporte un 10%, llegarías a unos ${more} en 20 años`, `En un escenario pesimista (${lowRate}% anual), serían ${low} en 20 años`],
    timeHead: ["Impacto pequeño en tu vida productiva", "Un impacto relevante en tu tiempo", "Una parte grande de tu vida productiva"],
    timeBody: (name, months, age, pct, left) => `${name} cuesta ${months} meses de trabajo. A los ${age} años, es el ${pct}% de los ${left} años productivos que te quedan hasta los 65. Pregúntate si vale ese pedazo de tu vida.`,
    cmpHead: (name) => `${name} cuesta menos horas de vida`,
    cmpBody: (cheap, h, diff, days, exp) => `${cheap} cuesta ${h} horas de trabajo, ${diff} menos que ${exp}. Son ${days} días laborables. Si ambos cubren lo que necesitas, la diferencia es tiempo libre de vuelta.`,
    cmpNeed: ["Introduce tu salario en la Calculadora", "Sin el valor de tu hora no se puede comparar en horas de vida."],
    dreamHead: (name) => `Empieza por ${name}`,
    dreamBody: (months, order) => `Es el sueño más rápido de lograr: ${months} meses de trabajo. Una victoria temprana da impulso para los siguientes. Orden sugerido, del más rápido al más largo: ${order}.`,
    coupleNone: ["Introduce los ingresos", "Añade el ingreso de cada uno para ver un reparto justo."],
    coupleHead: (a, b) => `Reparto proporcional: ${a}% / ${b}%`,
    coupleBody: (na, pa, nb, pb) => `${na} gana el ${pa}% del ingreso de la pareja y ${nb}, el ${pb}%. Repartiendo cada objetivo en esa proporción, el esfuerzo en horas de trabajo es igual para los dos.`,
    coupleGoal: (g, na, va, nb, vb) => `${g}: ${na} ${va}, ${nb} ${vb}`,
    freeHead: ["Ritmo fuerte hacia la libertad", "Ritmo posible, se puede acelerar", "Ritmo lento para la meta", "A este ritmo, la meta queda fuera de alcance"],
    freeBody: (target, missing, inv, r, time) => `Tu meta es ${target} (25 veces el gasto anual). Faltan ${missing}. Invirtiendo ${inv} al mes al ${r}% anual, ${time}.`,
    freeTime: (y, m) => `llegas en ${y} años y ${m} meses`,
    freeNever: "la meta tardaría más de 80 años",
    freeB1: (inv, t) => `Invirtiendo ${inv} al mes: ${t}`,
    freeB2: (t) => `Recortando un 10% los gastos mensuales: ${t}`,
    yrs: (y) => (y === null ? "más de 80 años" : `${y} años`),
  },
};

export function localAnalysis(module, lang, d, { fmt, fmtNum, t }) {
  const T = TXT[lang] || TXT.pt;
  const num0 = (v) => fmtNum(v, 0);
  const num1 = (v) => fmtNum(v, 1);

  switch (module) {
    case "purchase": {
      const pct = n(d.pct), salary = n(d.salary), price = n(d.price);
      const tier = pct <= 10 ? 0 : pct <= 50 ? 1 : 2;
      const monthsToSave = Math.max(Math.ceil(price / Math.max(salary * 0.2, 1)), 1);
      const strat = typeof T.strat[tier] === "function" ? T.strat[tier](fmt(price / monthsToSave), monthsToSave) : T.strat[tier];
      return {
        classificacao: [t.verdictHealthy, t.verdictPlanning, t.verdictHighImpact][tier],
        emoji: ["🟢", "🟡", "🔴"][tier],
        risco: `${T.risk(num0(d.hours), num1(pct))} ${T.riskTail[pct > 100 ? 3 : tier]}`,
        estrategias: strat,
        economia: T.save(fmt(salary * 0.1), Math.max(Math.ceil(price / Math.max(salary * 0.1, 1)), 1)),
      };
    }
    case "reality": {
      const list = (d.expenses || []).filter(e => n(e.value) > 0);
      if (!list.length) return { headline: T.noExpenses[0], body: T.noExpenses[1] };
      const b = [...list].sort((x, y) => n(y.value) - n(x.value))[0];
      const v = n(b.value);
      return {
        headline: T.cutHead(b.name),
        body: T.cutBody(b.name, fmt(v), fmt(v * 120), fmt(v * 60)),
        bullets: T.cutBullets(fmt(v), fmt(fv(v, 8, 120))),
      };
    }
    case "invest": {
      const m = n(d.monthly), r = n(d.ratePct);
      if (m <= 0) return { headline: T.investNone[0], body: T.investNone[1] };
      const tier = r <= 8 ? 0 : r <= 15 ? 1 : 2;
      const lowRate = Math.max(r - 3, 0);
      return {
        headline: T.investHead[tier],
        body: T.investBody(fmt(m), num1(r), fmt(d.fv10), fmt(d.fv20), fmt(m * 240)),
        bullets: T.investBullets(fmt(fv(m * 1.1, r, 240)), fmt(fv(m, lowRate, 240)), num1(lowRate)),
      };
    }
    case "timeline": {
      const pct = n(d.pctRemaining);
      const tier = pct < 1 ? 0 : pct < 5 ? 1 : 2;
      return {
        headline: T.timeHead[tier],
        body: T.timeBody(d.name || "—", num1(d.months), num0(d.age), num1(pct), num0(Math.max(65 - n(d.age), 0))),
      };
    }
    case "compare": {
      const items = (d.items || []).filter(i => n(i.hours) > 0);
      if (n(d.hourly) <= 0 || items.length < 2) return { headline: T.cmpNeed[0], body: T.cmpNeed[1] };
      const sorted = [...items].sort((a, b) => n(a.hours) - n(b.hours));
      const cheap = sorted[0], exp = sorted[sorted.length - 1];
      const diff = n(exp.hours) - n(cheap.hours);
      return {
        headline: T.cmpHead(cheap.name || "—"),
        body: T.cmpBody(cheap.name || "—", num1(cheap.hours), num1(diff), num1(diff / 8), exp.name || "—"),
      };
    }
    case "dream": {
      const goals = [...(d.goals || [])].sort((a, b) => n(a.months) - n(b.months));
      if (!goals.length) return { headline: "—", body: "" };
      return {
        headline: T.dreamHead(goals[0].name),
        body: T.dreamBody(num1(goals[0].months), goals.map(g => g.name).join(" → ")),
      };
    }
    case "couple": {
      const a = n(d.incomeA), b = n(d.incomeB), total = a + b;
      if (total <= 0) return { headline: T.coupleNone[0], body: T.coupleNone[1] };
      const pa = Math.round((a / total) * 100), pb = 100 - pa;
      return {
        headline: T.coupleHead(pa, pb),
        body: T.coupleBody(d.nameA, pa, d.nameB, pb),
        bullets: (d.goals || []).slice(0, 3).map(g => T.coupleGoal(g.name, d.nameA, fmt(n(g.price) * a / total), d.nameB, fmt(n(g.price) * b / total))),
      };
    }
    case "freedom": {
      const years = d.years === null || d.years === undefined ? null : n(d.years);
      const tier = years === null ? 3 : years <= 15 ? 0 : years <= 30 ? 1 : 2;
      const time = years === null ? T.freeNever : T.freeTime(num0(years), num0(d.remMonths));
      const more = n(d.invest) * 1.5;
      const m1 = monthsTo(n(d.target), n(d.wealth), more, n(d.ratePct));
      const m2 = monthsTo(n(d.target) * 0.9, n(d.wealth), n(d.invest), n(d.ratePct));
      const y = (m) => (m === null ? null : Math.round(m / 12));
      return {
        headline: T.freeHead[tier],
        body: T.freeBody(fmt(d.target), fmt(d.missing), fmt(d.invest), num1(d.ratePct), time),
        bullets: [T.freeB1(fmt(more), T.yrs(y(m1))), T.freeB2(T.yrs(y(m2)))],
      };
    }
    default:
      return null;
  }
}
