import "dayjs/locale/fr";
import {
	type RecurrenceFrequency,
	RecurrenceInput,
	type RecurrenceInputLabels,
	type RecurrenceMonthlyOn,
	type RecurrenceSummaryContext,
} from "@mantine-bites/recurrence-input";
import type { MantineDemo } from "@mantinex/demo";

const code = `
import 'dayjs/locale/fr';

import {
  type RecurrenceFrequency,
  RecurrenceInput,
  type RecurrenceInputLabels,
  type RecurrenceMonthlyOn,
  type RecurrenceSummaryContext,
} from '@mantine-bites/recurrence-input';

const units: Record<RecurrenceFrequency, [string, string]> = {
  daily: ['jour', 'jours'],
  weekly: ['semaine', 'semaines'],
  monthly: ['mois', 'mois'],
  yearly: ['an', 'ans'],
};

function getOnText(on: RecurrenceMonthlyOn, context: RecurrenceSummaryContext) {
  if (on.type === 'weekday') {
    const position = context.labels.positions[on.position].toLowerCase();
    return \`le \${position} \${context.formatWeekday(on.weekday)}\`;
  }

  if (on.type === 'workday') {
    const position = context.labels.positions[on.position].toLowerCase();
    return \`le \${position} \${context.labels.workday.toLowerCase()}\`;
  }

  const days = [...on.days]
    .sort((a, b) => (a < 0 ? 1 : b < 0 ? -1 : a - b))
    .map((day) => (day === -1 ? 'le dernier jour' : \`le \${day}\`));

  return days.join(', ');
}

const labels: Partial<RecurrenceInputLabels> = {
  frequency: 'Répétition',
  none: 'Ne se répète pas',
  daily: 'Tous les jours',
  weekly: 'Toutes les semaines',
  monthly: 'Tous les mois',
  yearly: 'Tous les ans',
  interval: 'Intervalle',
  intervalUnit: (frequency, interval) => units[frequency][interval === 1 ? 0 : 1],
  weekdays: 'Jours',
  on: 'Le',
  day: 'Jour',
  lastDay: 'Dernier jour',
  positions: {
    1: 'Premier',
    2: 'Deuxième',
    3: 'Troisième',
    4: 'Quatrième',
    5: 'Cinquième',
    [-1]: 'Dernier',
  },
  daysOfMonth: 'Jours du mois',
  weekday: 'Jour de la semaine',
  workday: 'Jour ouvré',
  months: 'En',
  skippedMonths: 'Ignoré les mois sans ce jour',
  skippedYears: 'Ignoré les années sans ce jour',
  ends: 'Fin',
  never: 'Jamais',
  onDate: 'À une date',
  afterCount: 'Après',
  endDate: 'Date de fin',
  count: 'Nombre de fois',
  countUnit: () => 'fois',
  dateFormat: 'D MMMM YYYY',
  customRule: (value) => \`Règle personnalisée : \${value}\`,
  invalidRule: (value) => \`Règle non valide : \${value}\`,
  customRuleMessage: 'Cette règle ne peut pas être modifiée ici. Elle est conservée.',
  invalidRuleMessage: "Cette valeur n'est pas une règle valide. Elle est conservée.",
  replaceRule: 'Remplacer la règle',
  replacePlaceholder: 'Choisir une règle',
  clear: 'Effacer',
  close: 'Fermer',
  summary: (rule, context) => {
    const { labels, formatWeekday, formatMonth, formatDate } = context;
    const parts = [
      rule.interval === 1
        ? labels[rule.frequency]
        : \`Intervalle de \${rule.interval} \${labels.intervalUnit(rule.frequency, rule.interval)}\`,
    ];

    if (rule.frequency === 'weekly') {
      parts.push(rule.weekdays.map(formatWeekday).join(', '));
    }

    if (rule.frequency === 'monthly') {
      parts.push(getOnText(rule.on, context));
    }

    if (rule.frequency === 'yearly') {
      const months = [...rule.months].sort((a, b) => a - b).map(formatMonth);
      parts.push(\`\${getOnText(rule.on, context)} (\${months.join(', ')})\`);
    }

    if (rule.end.type === 'date') {
      parts.push(\`jusqu'au \${formatDate(rule.end.date)}\`);
    }

    if (rule.end.type === 'count') {
      parts.push(\`\${rule.end.count} fois\`);
    }

    return parts.join(', ');
  },
};

function Demo() {
  return (
    <RecurrenceInput
      label="Répéter"
      locale="fr"
      labels={labels}
      startDate="2026-12-15"
      defaultValue="FREQ=MONTHLY;BYDAY=-1FR;UNTIL=20271231T235959"
    />
  );
}
`;

const units: Record<RecurrenceFrequency, [string, string]> = {
	daily: ["jour", "jours"],
	weekly: ["semaine", "semaines"],
	monthly: ["mois", "mois"],
	yearly: ["an", "ans"],
};

function getOnText(on: RecurrenceMonthlyOn, context: RecurrenceSummaryContext) {
	if (on.type === "weekday") {
		const position = context.labels.positions[on.position].toLowerCase();
		return `le ${position} ${context.formatWeekday(on.weekday)}`;
	}

	if (on.type === "workday") {
		const position = context.labels.positions[on.position].toLowerCase();
		return `le ${position} ${context.labels.workday.toLowerCase()}`;
	}

	const days = [...on.days]
		.sort((a, b) => (a < 0 ? 1 : b < 0 ? -1 : a - b))
		.map((day) => (day === -1 ? "le dernier jour" : `le ${day}`));

	return days.join(", ");
}

const labels: Partial<RecurrenceInputLabels> = {
	frequency: "Répétition",
	none: "Ne se répète pas",
	daily: "Tous les jours",
	weekly: "Toutes les semaines",
	monthly: "Tous les mois",
	yearly: "Tous les ans",
	interval: "Intervalle",
	intervalUnit: (frequency, interval) =>
		units[frequency][interval === 1 ? 0 : 1],
	weekdays: "Jours",
	on: "Le",
	day: "Jour",
	lastDay: "Dernier jour",
	positions: {
		1: "Premier",
		2: "Deuxième",
		3: "Troisième",
		4: "Quatrième",
		5: "Cinquième",
		[-1]: "Dernier",
	},
	daysOfMonth: "Jours du mois",
	weekday: "Jour de la semaine",
	workday: "Jour ouvré",
	months: "En",
	skippedMonths: "Ignoré les mois sans ce jour",
	skippedYears: "Ignoré les années sans ce jour",
	ends: "Fin",
	never: "Jamais",
	onDate: "À une date",
	afterCount: "Après",
	endDate: "Date de fin",
	count: "Nombre de fois",
	countUnit: () => "fois",
	dateFormat: "D MMMM YYYY",
	customRule: (value) => `Règle personnalisée : ${value}`,
	invalidRule: (value) => `Règle non valide : ${value}`,
	customRuleMessage:
		"Cette règle ne peut pas être modifiée ici. Elle est conservée.",
	invalidRuleMessage:
		"Cette valeur n'est pas une règle valide. Elle est conservée.",
	replaceRule: "Remplacer la règle",
	replacePlaceholder: "Choisir une règle",
	clear: "Effacer",
	close: "Fermer",
	summary: (rule, context) => {
		const { labels, formatWeekday, formatMonth, formatDate } = context;
		const parts = [
			rule.interval === 1
				? labels[rule.frequency]
				: `Intervalle de ${rule.interval} ${labels.intervalUnit(rule.frequency, rule.interval)}`,
		];

		if (rule.frequency === "weekly") {
			parts.push(rule.weekdays.map(formatWeekday).join(", "));
		}

		if (rule.frequency === "monthly") {
			parts.push(getOnText(rule.on, context));
		}

		if (rule.frequency === "yearly") {
			const months = [...rule.months].sort((a, b) => a - b).map(formatMonth);
			parts.push(`${getOnText(rule.on, context)} (${months.join(", ")})`);
		}

		if (rule.end.type === "date") {
			parts.push(`jusqu'au ${formatDate(rule.end.date)}`);
		}

		if (rule.end.type === "count") {
			parts.push(`${rule.end.count} fois`);
		}

		return parts.join(", ");
	},
};

function Demo() {
	return (
		<RecurrenceInput
			label="Répéter"
			locale="fr"
			labels={labels}
			startDate="2026-12-15"
			defaultValue="FREQ=MONTHLY;BYDAY=-1FR;UNTIL=20271231T235959"
		/>
	);
}

export const localization: MantineDemo = {
	type: "code",
	component: Demo,
	code,
	centered: true,
	maxWidth: 360,
};
