export type Option = { value: string; label: string; weight: number };
export type Question = {
  n: number;
  text: string;
  options: Option[];
};

export const questions: Question[] = [
  {
    n: 1,
    text: "Ushbu funksiya avtomatlashtirilganmi (ya'ni inson omili ushbu funksiyani bajarishda bartaraf etilganmi)?",
    options: [
      { value: "ha", label: "Ha", weight: 0 },
      { value: "yoq", label: "Yo'q", weight: 1 },
      { value: "qisman", label: "Qisman", weight: 0.5 },
    ],
  },
  {
    n: 2,
    text: "Ushbu funksiyani bajarish jarayonlari alohida tartibga solinganmi (normativ-huquqiy/ichki idoraviy hujjat yoki tartib taomillar bilan)?",
    options: [
      { value: "ha", label: "Ha", weight: 0 },
      { value: "yoq", label: "Yo'q", weight: 1 },
    ],
  },
  {
    n: 3,
    text: "Ushbu funksiya nazorat funksiyasi hisoblanadimi?",
    options: [
      { value: "ha", label: "Ha", weight: 1 },
      { value: "yoq", label: "Yo'q", weight: 0 },
    ],
  },
  {
    n: 4,
    text: "Ushbu funksiyni bajarish doirasida davlat tomonidan hujjatlar, ruxsatnomalar, xulosalar (shu jumladan baholash xulosalari) beriladimi?",
    options: [
      { value: "ha", label: "Ha", weight: 1 },
      { value: "yoq", label: "Yo'q", weight: 0 },
    ],
  },
  {
    n: 5,
    text: "Ushbu funksiyani bajarish doirasida normativ-huquqiy/ichki idoraviy hujjatda belgilangan harakatlarni muvofiqlashtirish va tasdiqlash amalga oshiriladimi?",
    options: [
      { value: "ha", label: "Ha", weight: 1 },
      { value: "yoq", label: "Yo'q", weight: 0 },
    ],
  },
  {
    n: 6,
    text: "Ushbu funksiya bajarish natijasida shartnomalar tuziladimi?",
    options: [
      { value: "ha", label: "Ha", weight: 1 },
      { value: "yoq", label: "Yo'q", weight: 0 },
    ],
  },
  {
    n: 7,
    text: "Ushbu funksiyani bajarish jarayonida jismoniy yoki yuridik shaxslar bilan to'g'ridan-to'g'ri aloqa qilish imkoniyati mavjudmi?",
    options: [
      { value: "ha_nazorat_ostida", label: "Ha, nazorat ostida", weight: 0.5 },
      { value: "ha_nazoratsiz", label: "Ha, nazoratsiz", weight: 1 },
      { value: "yoq", label: "Yo'q", weight: 0 },
    ],
  },
  {
    n: 8,
    text: "Ushbu funksiyani bajarish jarayonida qaror qabul qilishda nechta shaxs ishtirok etadi?",
    options: [
      { value: "bir", label: "Bir", weight: 1 },
      { value: "ikki", label: "Ikki va undan ko'p", weight: 0 },
      { value: "qabul", label: "Qaror qabul qilinmaydi", weight: 0 },
    ],
  },
  {
    n: 9,
    text: "Ushbu funksiyani bajarishda bir necha nomzodlar (jismoniy yoki yuridik shaxslar) subyektiv parametrlar bo'yicha taqqoslanadimi?",
    options: [
      { value: "ha", label: "Ha", weight: 1 },
      { value: "yoq", label: "Yo'q", weight: 0 },
    ],
  },
  {
    n: 10,
    text: "Ushbu funksiyani bajarishda moddiy-texnik/moliyaviy resurslarni saqlash va taqsimlash amalga oshiriladimi?",
    options: [
      { value: "ha", label: "Ha", weight: 1 },
      { value: "yoq", label: "Yo'q", weight: 0 },
    ],
  },
  {
    n: 11,
    text: "Ushbu funksiyani bajarishda oxirgi bir yilda tasdiqlangan korrupsiyaviy xatti-harakat/jinoyat sodir etilganmi?",
    options: [
      { value: "ha", label: "Ha", weight: 1 },
      { value: "yoq", label: "Yo'q", weight: 0 },
    ],
  },
  {
    n: 12,
    text: "Ushbu funksiya bilan bog'liq korrupsiya harakatlari to'g'risida kelib tushgan xabarlar mavjudmi?",
    options: [
      { value: "ha", label: "Ha", weight: 1 },
      { value: "yoq", label: "Yo'q", weight: 0 },
    ],
  },
];

export function calculateScore(answers: Record<number, string>): number {
  const raw = questions.reduce((sum, q) => {
    const sel = q.options.find((o) => o.value === answers[q.n]);
    return sum + (sel?.weight ?? 0);
  }, 0);
  return Math.round(raw * 10) / 10;
}
