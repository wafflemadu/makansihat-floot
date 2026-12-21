// MakanSihat building blocks from the Figma file "MakanSihat UI" (same as the Glide app): the icons (same paths),
// the components (Top bar, Bottom nav, Button, Chip, Food card, Progress bar, Result badge, Disclaimer,
// Demo notice, Toggle), the English and BM wording of each screen, and the meal-check rule.
// Styles live in components/MsShell.module.css.
import React from "react";
import { NavLink, useNavigate } from "react-router";
import { useLang, type Lang } from "../helpers/msLang";
import type { Food, Meal, Profile } from "../helpers/msData";

// ---------------------------------------------------------------- icons
type IconName =
  | "back" | "chevron" | "home" | "plusCircle" | "chart" | "user" | "check" | "checkCircle" | "alert" | "xCircle"
  | "info" | "bowl" | "camera" | "search" | "mic" | "bulb" | "meal" | "pill" | "clinic" | "upload" | "file";

const ICONS: Record<IconName, { vb: number; body: (c: string) => React.ReactNode }> = {
  back: { vb: 28, body: (c) => <path d="M17.5 5.83337L9.33334 14L17.5 22.1667" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" stroke={c} /> },
  chevron: { vb: 22, body: (c) => <path d="M8.25 4.58337L14.6667 11L8.25 17.4167" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" stroke={c} /> },
  home: { vb: 26, body: (c) => <path d="M3.79166 11.375L13 3.79163L22.2083 11.375V22.2083H16.25V15.7083H9.75V22.2083H3.79166V11.375Z" strokeWidth="2" strokeLinejoin="round" stroke={c} /> },
  plusCircle: { vb: 26, body: (c) => (<><path d="M22.75 13C22.75 18.3848 18.3848 22.75 13 22.75C7.61522 22.75 3.25 18.3848 3.25 13C3.25 7.61522 7.61522 3.25 13 3.25C18.3848 3.25 22.75 7.61522 22.75 13Z" strokeWidth="2" stroke={c} /><path d="M13 8.66663V17.3333M8.66667 13H17.3333" strokeWidth="2" strokeLinecap="round" stroke={c} /></>) },
  chart: { vb: 26, body: (c) => <path d="M5.41666 21.6666V11.9166M13 21.6666V5.41663M20.5833 21.6666V15.1666" strokeWidth="2.5" strokeLinecap="round" stroke={c} /> },
  user: { vb: 26, body: (c) => (<><path d="M17.3333 8.66671C17.3333 11.0599 15.3932 13 13 13C10.6068 13 8.66666 11.0599 8.66666 8.66671C8.66666 6.27347 10.6068 4.33337 13 4.33337C15.3932 4.33337 17.3333 6.27347 17.3333 8.66671Z" strokeWidth="2" stroke={c} /><path d="M4.33334 22.75C4.33334 18.4167 8.23334 16.25 13 16.25C17.7667 16.25 21.6667 18.4167 21.6667 22.75" strokeWidth="2" strokeLinecap="round" stroke={c} /></>) },
  check: { vb: 20, body: (c) => <path d="M4.16666 10.4166L7.91666 14.1666L15.8333 5.83331" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke={c} /> },
  checkCircle: { vb: 22, body: (c) => (<><path d="M19.25 11C19.25 15.5563 15.5563 19.25 11 19.25C6.44365 19.25 2.75 15.5563 2.75 11C2.75 6.44365 6.44365 2.75 11 2.75C15.5563 2.75 19.25 6.44365 19.25 11Z" strokeWidth="2" stroke={c} /><path d="M7.33337 11.4584L9.80837 13.9334L14.6667 8.80005" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" stroke={c} /></>) },
  alert: { vb: 22, body: (c) => (<><path d="M19.25 11C19.25 15.5563 15.5563 19.25 11 19.25C6.44365 19.25 2.75 15.5563 2.75 11C2.75 6.44365 6.44365 2.75 11 2.75C15.5563 2.75 19.25 6.44365 19.25 11Z" strokeWidth="2" stroke={c} /><path d="M11 6.875V11.9167M11 15.125V15.1342" strokeWidth="2.5" strokeLinecap="round" stroke={c} /></>) },
  xCircle: { vb: 26, body: (c) => (<><path d="M22.75 13C22.75 18.3848 18.3848 22.75 13 22.75C7.61522 22.75 3.25 18.3848 3.25 13C3.25 7.61522 7.61522 3.25 13 3.25C18.3848 3.25 22.75 7.61522 22.75 13Z" strokeWidth="2" stroke={c} /><path d="M9.75 9.75L16.25 16.25M16.25 9.75L9.75 16.25" strokeWidth="2.2" strokeLinecap="round" stroke={c} /></>) },
  info: { vb: 22, body: (c) => (<><path d="M19.25 11C19.25 15.5563 15.5563 19.25 11 19.25C6.44365 19.25 2.75 15.5563 2.75 11C2.75 6.44365 6.44365 2.75 11 2.75C15.5563 2.75 19.25 6.44365 19.25 11Z" strokeWidth="2" stroke={c} /><path d="M11 10.0834V15.125M11 7.15002V7.15919" strokeWidth="2.5" strokeLinecap="round" stroke={c} /></>) },
  bowl: { vb: 60, body: (c) => (<><path d="M7.5 28.75H52.5C52.5 34.7174 50.1295 40.4403 45.9099 44.6599C41.6903 48.8795 35.9674 51.25 30 51.25C24.0326 51.25 18.3097 48.8795 14.0901 44.6599C9.87053 40.4403 7.5 34.7174 7.5 28.75Z" fill={c} /><path d="M22.5001 7.5C25.5001 10.25 19.5001 13.25 22.5001 17.5M32.5001 7.5C35.5001 10.25 29.5001 13.25 32.5001 17.5M42.5001 10C44.5001 12 40.5001 14 42.5001 17" strokeWidth="1.6" strokeLinecap="round" stroke={c} /></>) },
  camera: { vb: 30, body: (c) => (<><path d="M6.875 8.75H23.125C24.8509 8.75 26.25 10.1491 26.25 11.875V21.875C26.25 23.6009 24.8509 25 23.125 25H6.875C5.14911 25 3.75 23.6009 3.75 21.875V11.875C3.75 10.1491 5.14911 8.75 6.875 8.75Z" strokeWidth="2" stroke={c} /><path d="M19.375 16.875C19.375 19.2912 17.4162 21.25 15 21.25C12.5838 21.25 10.625 19.2912 10.625 16.875C10.625 14.4588 12.5838 12.5 15 12.5C17.4162 12.5 19.375 14.4588 19.375 16.875Z" strokeWidth="2" stroke={c} /><path d="M10.625 8.75L12.5 5.625H17.5L19.375 8.75" strokeWidth="2" strokeLinejoin="round" stroke={c} /></>) },
  search: { vb: 24, body: (c) => (<><path d="M17.5 11C17.5 14.5899 14.5899 17.5 11 17.5C7.41015 17.5 4.5 14.5899 4.5 11C4.5 7.41015 7.41015 4.5 11 4.5C14.5899 4.5 17.5 7.41015 17.5 11Z" strokeWidth="2" stroke={c} /><path d="M20 20L15.8 15.8" strokeWidth="2" strokeLinecap="round" stroke={c} /></>) },
  mic: { vb: 26, body: (c) => (<><path d="M13 3.25C14.7949 3.25 16.25 4.70507 16.25 6.5V11.9167C16.25 13.7116 14.7949 15.1667 13 15.1667C11.2051 15.1667 9.75 13.7116 9.75 11.9167V6.5C9.75 4.70507 11.2051 3.25 13 3.25Z" strokeWidth="2" stroke={c} /><path d="M5.95825 11.9167C5.95825 13.7842 6.70014 15.5753 8.02071 16.8959C9.34128 18.2164 11.1324 18.9583 12.9999 18.9583M12.9999 18.9583C14.8675 18.9583 16.6586 18.2164 17.9791 16.8959C19.2997 15.5753 20.0416 13.7842 20.0416 11.9167M12.9999 18.9583V22.75" strokeWidth="2" strokeLinecap="round" stroke={c} /></>) },
  bulb: { vb: 22, body: (c) => <path d="M8.24996 16.5H13.75M9.16663 19.25H12.8333M11 2.74999C9.82937 2.74267 8.68698 3.10903 7.73898 3.79577C6.79097 4.48252 6.08681 5.45382 5.72892 6.56838C5.37103 7.68294 5.37809 8.88262 5.74907 9.99289C6.12005 11.1032 6.8356 12.0661 7.79163 12.7417C8.34163 13.2 8.70829 13.8417 8.70829 14.6667H13.2916C13.2916 13.8417 13.6583 13.2 14.2083 12.7417C15.1643 12.0661 15.8799 11.1032 16.2508 9.99289C16.6218 8.88262 16.6289 7.68294 16.271 6.56838C15.9131 5.45382 15.2089 4.48252 14.2609 3.79577C13.3129 3.10903 12.1705 2.74267 11 2.74999Z" strokeWidth="2" strokeLinejoin="round" stroke={c} /> },
  meal: { vb: 24, body: (c) => (<><path d="M4 11H20C20 13.1217 19.1571 15.1566 17.6569 16.6569C16.1566 18.1571 14.1217 19 12 19C9.87827 19 7.84344 18.1571 6.34315 16.6569C4.84285 15.1566 4 13.1217 4 11Z" strokeWidth="2" strokeLinejoin="round" stroke={c} /><path d="M12 4V7" strokeWidth="2" strokeLinecap="round" stroke={c} /></>) },
  pill: { vb: 24, body: (c) => (<><path d="M7 8.5H17C18.933 8.5 20.5 10.067 20.5 12C20.5 13.933 18.933 15.5 17 15.5H7C5.067 15.5 3.5 13.933 3.5 12C3.5 10.067 5.067 8.5 7 8.5Z" strokeWidth="2" stroke={c} /><path d="M12 8.5V15.5" strokeWidth="2" stroke={c} /></>) },
  clinic: { vb: 24, body: (c) => (<><path d="M7 4H17C18.6569 4 20 5.34315 20 7V17C20 18.6569 18.6569 20 17 20H7C5.34315 20 4 18.6569 4 17V7C4 5.34315 5.34315 4 7 4Z" strokeWidth="2" stroke={c} /><path d="M12 8V16M8 12H16" strokeWidth="2" strokeLinecap="round" stroke={c} /></>) },
  upload: { vb: 44, body: (c) => <path d="M22.0001 27.4999V7.33325M30.2501 15.5833L22.0001 7.33325L13.7501 15.5833M9.16675 36.6666H34.8334" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={c} /> },
  file: { vb: 30, body: (c) => (<><path d="M17.5 3.75H8.75C8.08696 3.75 7.45107 4.01339 6.98223 4.48223C6.51339 4.95107 6.25 5.58696 6.25 6.25V23.75C6.25 24.413 6.51339 25.0489 6.98223 25.5178C7.45107 25.9866 8.08696 26.25 8.75 26.25H21.25C21.913 26.25 22.5489 25.9866 23.0178 25.5178C23.4866 25.0489 23.75 24.413 23.75 23.75V10L17.5 3.75Z" strokeWidth="2" strokeLinejoin="round" stroke={c} /><path d="M17.5 3.75V10H23.75M11.25 16.25H18.75M11.25 21.25H18.75" strokeWidth="2" strokeLinecap="round" stroke={c} /></>) },
};

export function Icon({ name, size, color }: { name: IconName; size: number; color: string }) {
  const i = ICONS[name];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${i.vb} ${i.vb}`} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      {i.body(color)}
    </svg>
  );
}

export const C = {
  text: "#1B1B1B", muted: "#5F6B5F", primary: "#2E7D32", primaryLight: "#E8F5E9", border: "#DDE5DD",
  caution: "#F9A825", cautionLight: "#FFF4D6", cautionText: "#7A4F00", avoid: "#C62828", avoidLight: "#FDE7E7",
};

// ---------------------------------------------------------------- wording (Figma EN / BM screens)
const S = {
  tagline: ["Eat smarter for your blood pressure, blood sugar and cholesterol, with Malaysian food you know.", "Makan lebih bijak untuk tekanan darah, gula dalam darah dan kolesterol anda, dengan makanan Malaysia yang anda kenali."],
  getStarted: ["Get started", "Mula"],
  haveAccount: ["I already have an account", "Saya sudah ada akaun"],
  beforeStart: ["Before you start", "Sebelum anda mula"],
  guideNotDoctor: ["MakanSihat is a guide, not a doctor", "MakanSihat ialah panduan, bukan doktor"],
  disc1: ["• Gives general food guidance based on the Malaysian Dietary Guidelines.", "• Memberi panduan makanan umum berdasarkan Garis Panduan Diet Malaysia."],
  disc2: ["• Does not diagnose or treat any health condition.", "• Tidak mendiagnosis atau merawat sebarang masalah kesihatan."],
  disc3: ["• Always follow your doctor or dietitian. Do not change your medicine because of this app.", "• Sentiasa ikut nasihat doktor atau pakar diet anda. Jangan ubah ubat anda kerana aplikasi ini."],
  disc6: ["• Diabetes advice is for Type 2 diabetes. If you have Type 1 or pregnancy diabetes, follow your doctor and dietitian.", "• Nasihat kencing manis adalah untuk diabetes jenis 2. Untuk diabetes jenis 1 atau semasa hamil, ikut nasihat doktor dan pakar diet."],
  disc4: ["• Nutrient values from published food databases, checked by Foodnatic Club, UPM.", "• Nilai nutrien daripada pangkalan data makanan yang diterbitkan, disemak oleh Kelab Foodnatic, UPM."],
  backProfile: ["Back to profile", "Kembali ke profil"],
  creditsTitle: ["Health rules reviewed by", "Peraturan kesihatan disemak oleh"],
  credits: ["Dr. Zaini binti Bahari, Dietitian, Senior Lecturer, Department of Dietetics, Faculty of Medicine and Health Sciences, UPM, with Foodnatic Club members Arina Hanania binti Roestam, Boo Koh Zheng Sheng, Amira Natasha binti Mohamad Nazali, Arrisya Fatma binti Ahmad Senari and Chu Yin Shuen, UPM (December 2026).", "Dr. Zaini binti Bahari, Pakar Diet, Pensyarah Kanan, Jabatan Dietetik, Fakulti Perubatan dan Sains Kesihatan, UPM, bersama ahli Kelab Foodnatic Arina Hanania binti Roestam, Boo Koh Zheng Sheng, Amira Natasha binti Mohamad Nazali, Arrisya Fatma binti Ahmad Senari dan Chu Yin Shuen, UPM (Disember 2026)."],
  disc5: ["• Free to use. Your health data stays private.", "• Percuma. Data kesihatan anda kekal peribadi."],
  understand: ["I understand", "Saya faham"],
  createAccount: ["Create account", "Daftar akaun"],
  nameLbl: ["Name", "Nama"],
  emailLbl: ["Email", "E-mel"],
  signUp: ["Sign up", "Daftar"],
  loginLink: ["Already have an account? Log in", "Sudah ada akaun? Log masuk"],
  signInTitle: ["Sign in to continue", "Log masuk untuk teruskan"],
  signInNote: ["Use your Google account. MakanSihat never sees your password.", "Guna akaun Google anda. MakanSihat tidak pernah melihat kata laluan anda."],
  yourHealth: ["Your health", "Kesihatan anda"],
  anyOfThese: ["Do you have any of these?", "Adakah anda mempunyai masalah ini?"],
  tickAll: ["Tick all that apply. We use this to check your meals.", "Tandakan semua yang berkaitan. Kami gunakan maklumat ini untuk menyemak makanan anda."],
  bp: ["High blood pressure", "Darah tinggi"],
  diabetes: ["Diabetes", "Kencing manis"],
  cholesterol: ["High cholesterol", "Kolesterol tinggi"],
  none: ["None / Not sure", "Tiada / Tidak pasti"],
  changeLater: ["You can change this later in Profile.", "Anda boleh menukarnya kemudian di Profil."],
  continue: ["Continue", "Teruskan"],
  yourName: ["Your name", "Nama anda"],
  yourAge: ["Your age", "Umur anda"],
  morning: ["Good morning", "Selamat pagi"],
  afternoon: ["Good afternoon", "Selamat petang"],
  evening: ["Good evening", "Selamat malam"],
  todaysLimits: ["Today's limits", "Had hari ini"],
  calories: ["Calories", "Kalori"],
  salt: ["Salt (sodium)", "Garam (natrium)"],
  sugar: ["Sugar", "Gula"],
  fat: ["Fat", "Lemak"],
  carbs: ["Carbohydrate", "Karbohidrat"],
  calNote: ["General guide for adults. Your doctor or dietitian may set a different target for you.", "Panduan umum untuk orang dewasa. Doktor atau pakar diet anda mungkin menetapkan sasaran berbeza."],
  saltNote: ["2,000 mg sodium ≈ 1 teaspoon of salt", "2,000 mg natrium ≈ 1 sudu teh garam"],
  sugarNote: ["Total sugar, including natural sugar in fruit and milk", "Jumlah gula, termasuk gula semula jadi dalam buah dan susu"],
  carbsNote: ["Guide: 60–75 g per main meal, 15 g per snack. Rice, noodles, bread, kuih, fruit and milk all count. Don't skip carbs.", "Panduan: 60–75 g setiap hidangan utama, 15 g setiap snek. Nasi, mi, roti, kuih, buah dan susu semuanya dikira. Jangan tinggalkan karbohidrat."],
  kindAvoid: ["One meal doesn't decide your health. Try a lighter choice next meal.", "Satu hidangan tidak menentukan kesihatan anda. Cuba pilihan lebih ringan pada hidangan seterusnya."],
  todaysMeals: ["Today's meals", "Makanan hari ini"],
  seeAll: ["See all", "Lihat semua"],
  noMeals: ["No meals yet today", "Belum ada makanan hari ini"],
  addMealBtn: ["+  Add meal", "+  Tambah makanan"],
  navHome: ["Home", "Utama"],
  navAdd: ["Add meal", "Tambah"],
  navProgress: ["Progress", "Kemajuan"],
  navProfile: ["Profile", "Profil"],
  addMeal: ["Add meal", "Tambah makanan"],
  breakfast: ["Breakfast", "Sarapan"],
  lunch: ["Lunch", "Tengah hari"],
  dinner: ["Dinner", "Makan malam"],
  snack: ["Snack", "Snek"],
  snap: ["Snap your meal", "Ambil gambar makanan"],
  searchPh: ["Type or say a food", "Taip atau sebut makanan"],
  recent: ["Recent", "Terkini"],
  sameYesterday: ["↻ Same as yesterday", "↻ Sama seperti semalam"],
  popular: ["Popular Malaysian foods", "Makanan Malaysia popular"],
  noMatch: ["No food found. Try another name.", "Makanan tidak dijumpai. Cuba nama lain."],
  howMuch: ["How much did you eat?", "Berapa banyak anda makan?"],
  nutrition: ["Nutrition", "Nutrisi"],
  sourceNote: ["Calories and weight: MOH Bank Kalori. Salt, carbs, sugar and fat: Singapore Food Insights Database and Atlas of Food Exchanges & Portion Sizes (4th ed.), checked by Foodnatic Club, UPM.", "Kalori dan berat: Bank Kalori KKM. Garam, karbohidrat, gula dan lemak: Singapore Food Insights Database dan Atlas of Food Exchanges & Portion Sizes (edisi ke-4), disemak oleh Kelab Foodnatic, UPM."],
  checkMeal: ["Check this meal", "Semak makanan ini"],
  mealCheck: ["Meal check", "Semakan makanan"],
  good: ["Good for you", "Baik untuk anda"],
  less: ["Eat less", "Kurangkan"],
  avoid: ["Avoid", "Elakkan"],
  goodShort: ["Good", "Baik"],
  tipsLess: ["Try this next time", "Cuba ini lain kali"],
  tipsGood: ["Keep it up", "Bagus, teruskan"],
  tipsAvoid: ["Better choice", "Pilihan lebih baik"],
  seeBetter: ["See healthier choices  ›", "Lihat pilihan lebih sihat  ›"],
  guidance: ["For guidance only. Not medical advice or diagnosis.", "Untuk panduan sahaja. Bukan nasihat atau diagnosis perubatan."],
  saveMeal: ["Save meal", "Simpan makanan"],
  another: ["Choose another food", "Pilih makanan lain"],
  saved: ["Saved", "Disimpan"],
  saveFailed: ["Could not save. Please try again.", "Tidak dapat disimpan. Sila cuba lagi."],
  rHigh: ["High in {n}: {p}% of your daily limit.", "Tinggi {n}: {p}% daripada had harian anda."],
  rCarbMeal: ["High in carbohydrate: {g} g. Guide is up to {max} g per {m}.", "Tinggi karbohidrat: {g} g. Panduan sehingga {max} g bagi setiap {m}."],
  n_mainMeal: ["main meal", "hidangan utama"], n_snackMeal: ["snack", "snek"],
  rOver: ["Puts you over your daily {n} limit.", "Melebihi had {n} harian anda."],
  rGood1: ["Low in salt and fat for your health profile.", "Rendah garam dan lemak untuk profil kesihatan anda."],
  rGood2: ["Fits within your limits for today.", "Dalam had anda untuk hari ini."],
  n_salt: ["salt", "garam"], n_sugar: ["sugar", "gula"], n_satfat: ["saturated fat", "lemak tepu"], n_fat: ["fat", "lemak"], n_calories: ["calories", "kalori"], n_carbs: ["carbohydrate", "karbohidrat"],
  t_salt1: ["• Ask for less sambal", "• Minta kurang sambal"], t_salt2: ["• Ask for less kuah or sauce", "• Minta kurang kuah atau sos"],
  t_sugar1: ["• Plain water, not teh tarik", "• Air kosong, bukan teh tarik"], t_sugar2: ["• Teh o kosong, not teh tarik", "• Teh o kosong, bukan teh tarik"],
  t_fat1: ["• Boiled egg, not fried chicken", "• Telur rebus, bukan ayam goreng"], t_fat2: ["• Ask for less santan and oil", "• Minta kurang santan dan minyak"],
  t_cal1: ["• Share or order a smaller plate", "• Kongsi atau pesan pinggan lebih kecil"],
  t_carbs1: ["• Take less rice or noodles", "• Kurangkan nasi atau mi"],
  t_carbs2: ["• Don't skip carbs: choose wholegrain or a smaller portion", "• Jangan tinggalkan karbohidrat: pilih bijirin penuh atau bahagian lebih kecil"],
  t_satfat: ["• Less santan, ghee, fried food and processed meat", "• Kurangkan santan, minyak sapi, makanan bergoreng dan daging proses"],
  t_good1: ["• Add ulam or vegetables", "• Tambah ulam atau sayur"], t_good2: ["• Go easy on the sambal kicap", "• Kurangkan sambal kicap"],
  t_salt3: ["• Skip extra soy sauce, ketchup or salty sides", "• Elakkan kicap, sos atau lauk masin tambahan"],
  t_sugar3: ["• Ask for kurang manis", "• Minta kurang manis"],
  t_sugar4: ["• Ask for less syrup, or choose plain water", "• Minta kurang sirap, atau pilih air kosong"],
  t_sugar5: ["• No added sugar, honey or condensed milk", "• Jangan tambah gula, madu atau susu pekat"],
  t_sugar6: ["• Have a smaller piece, with plain water", "• Ambil bahagian lebih kecil, dengan air kosong"],
  t_fat3: ["• Choose grilled, steamed or soup, not fried", "• Pilih bakar, kukus atau sup, bukan goreng"],
  t_snack1: ["• Keep it to 1 small piece as a snack", "• Hadkan kepada 1 keping kecil sebagai snek"],
  t_snack2: ["• Fruit is a better snack choice", "• Buah ialah pilihan snek yang lebih baik"],
  t_drink1: ["• Keep your drinks without sugar", "• Kekalkan minuman tanpa gula"],
  t_veg1: ["• Eat it with a moderate portion of rice and lean protein", "• Makan bersama nasi secukupnya dan protein tanpa lemak"],
  t_water: ["• Drink plain water with your meal", "• Minum air kosong bersama makanan"],
  t_noData: ["• Check the food label if there is one, or eat a smaller portion", "• Semak label makanan jika ada, atau makan bahagian lebih kecil"],
  rNoData: ["No data for {n}, so we can't confirm it's a good choice.", "Tiada data {n}, jadi kami tidak dapat pastikan ia pilihan yang baik."],
  and: [" and ", " dan "],
  scanMeal: ["Scan meal", "Imbas makanan"],
  placeMeal: ["Place your meal inside the box", "Letakkan makanan anda dalam kotak"],
  scanDemo: ["DEMO: the result is preset. No real photo recognition.", "DEMO: keputusan telah ditetapkan. Tiada pengecaman foto sebenar."],
  takePhoto: ["Take photo", "Ambil foto"],
  fromGallery: ["Choose from gallery", "Pilih dari galeri"],
  scanning: ["Scanning your meal…", "Mengimbas makanan anda…"],
  takes: ["Takes 1–2 seconds", "Ambil masa 1–2 saat"],
  scanningDemo: ["DEMO: will show Nasi lemak as the result.", "DEMO: akan menunjukkan Nasi lemak sebagai keputusan."],
  cancel: ["Cancel", "Batal"],
  scanPrivacy: ["Your photo is only used to guess the dish and is not saved.", "Foto anda hanya digunakan untuk meneka hidangan dan tidak disimpan."],
  scanAiNote: ["AI is checking your photo against our Malaysian food list.", "AI sedang menyemak foto anda dengan senarai makanan Malaysia kami."],
  takesAi: ["Takes 2–5 seconds", "Ambil masa 2–5 saat"],
  scanUnsure: ["Not sure what this is. Please choose:", "Tidak pasti makanan ini. Sila pilih:"],
  scanFailed: ["Could not check the photo. Please try again.", "Tidak dapat menyemak foto. Sila cuba lagi."],
  aiGuess: ["AI: looks like {f} ({p}% sure)", "AI: kelihatan seperti {f} ({p}% pasti)"],
  noData: ["No data", "Tiada data"],
  satFat: ["Saturated fat", "Lemak tepu"],
  isThis: ["Is this {f}?", "Adakah ini {f}?"],
  yesThis: ["Yes, this is it", "Ya, betul"],
  otherChoices: ["Or is it one of these?", "Atau salah satu daripada ini?"],
  chooseManual: ["Choose food myself", "Pilih makanan sendiri"],
  retake: ["Take another photo", "Ambil foto lain"],
  scanBusy: ["Too many scans right now. Please wait a minute, or choose your food yourself.", "Terlalu banyak imbasan sekarang. Sila tunggu seminit, atau pilih makanan sendiri."],
  notFood: ["No food found in this photo.", "Tiada makanan dijumpai dalam foto ini."],
  notInList: ["This food may not be in our list yet.", "Makanan ini mungkin belum ada dalam senarai kami."],
  aiSeen: ["AI saw: {s}", "AI nampak: {s}"],
  scanRealNote: ["AI photo scan by Google Gemini. Please check the answer before you continue.", "Imbasan foto AI oleh Google Gemini. Sila semak jawapan sebelum teruskan."],
  disc7: ["• Food photos and health reports you upload are sent to Google Gemini to read them. They are not saved by MakanSihat.", "• Foto makanan dan laporan kesihatan yang anda muat naik dihantar kepada Google Gemini untuk dibaca. Ia tidak disimpan oleh MakanSihat."],
  notRight: ["Not right? Pick one:", "Bukan ini? Pilih satu:"],
  searchInstead: ["Search for the food", "Cari makanan"],
  yourProgress: ["Your progress", "Kemajuan anda"],
  tabSalt: ["Salt", "Garam"], tabSugar: ["Sugar", "Gula"], tabFat: ["Fat", "Lemak"], tabCalories: ["Calories", "Kalori"],
  thisWeek: ["{n} this week", "{n} minggu ini"],
  dailyLimit: ["Daily limit: {v}", "Had harian: {v}"],
  within: ["Within", "Dalam had"], near: ["Near", "Hampir"], over: ["Over", "Melebihi"],
  daysWithin: ["{a} of {b} days within your {n} limit", "{a} daripada {b} hari dalam had {n} anda"],
  topMeal_salt: ["Saltiest meal: {f} ({d})", "Makanan paling masin: {f} ({d})"],
  topMeal_sugar: ["Sweetest meal: {f} ({d})", "Makanan paling manis: {f} ({d})"],
  topMeal_fat: ["Fattiest meal: {f} ({d})", "Makanan paling berlemak: {f} ({d})"],
  topMeal_calories: ["Highest-calorie meal: {f} ({d})", "Makanan paling tinggi kalori: {f} ({d})"],
  noWeekMeals: ["No meals logged this week yet", "Belum ada makanan direkod minggu ini"],
  profile: ["Profile", "Profil"],
  myConditions: ["My health conditions", "Keadaan kesihatan saya"],
  reminders: ["Reminders", "Peringatan"],
  remindersSub: ["Meals, medicine, check-ups", "Makanan, ubat, pemeriksaan"],
  language: ["Language", "Bahasa"],
  langName: ["English", "Bahasa Melayu"],
  uploadReport: ["Upload health report", "Muat naik laporan kesihatan"],
  demoOnly: ["Demo only", "Demo sahaja"],
  aiRead: ["Read by AI", "Dibaca oleh AI"],
  about: ["About & disclaimer", "Tentang & penafian"],
  notMedical: ["Not medical advice", "Bukan nasihat perubatan"],
  logOut: ["Log out", "Log keluar"],
  remindersIntro: ["We will remind you to log meals, take medicine and book check-ups.", "Kami akan ingatkan anda untuk merekod makanan, makan ubat dan membuat temujanji pemeriksaan."],
  r_breakfast: ["Log breakfast", "Rekod sarapan"], r_lunch: ["Log lunch", "Rekod makan tengah hari"], r_dinner: ["Log dinner", "Rekod makan malam"],
  r_medicine: ["Take medicine", "Makan ubat"], r_checkup: ["Health check-up", "Pemeriksaan kesihatan"],
  everyDay: ["Every day, {t}", "Setiap hari, {t}"], every6: ["Every 6 months", "Setiap 6 bulan"],
  addReminder: ["+  Add reminder", "+  Tambah peringatan"],
  whatRemind: ["What should we remind you?", "Apa yang perlu diingatkan?"],
  time: ["Time", "Masa"],
  saveReminder: ["Save reminder", "Simpan peringatan"],
  betterTitle: ["Better choices", "Pilihan lebih baik"],
  suggestedFor: ["Suggested for {c}", "Dicadangkan untuk {c}"],
  suggestedHealthy: ["Suggested healthier choices", "Cadangan pilihan lebih sihat"],
  betterNote: ["Calories: MOH Bank Kalori. Ratings pending dietitian review.", "Kalori: Bank Kalori KKM. Penilaian menunggu semakan pakar diet."],
  uploadTitle: ["Upload report", "Muat naik laporan"],
  uploadYour: ["Upload your health check report", "Muat naik laporan pemeriksaan kesihatan anda"],
  pdfPhoto: ["Photo, or PDF up to 3 MB", "Foto, atau PDF sehingga 3 MB"],
  uploadDemo: ["DEMO: the file is not read. A sample report is shown.", "DEMO: fail tidak dibaca. Laporan contoh akan dipaparkan."],
  selectedFile: ["Selected file", "Fail dipilih"],
  uploadRead: ["Upload and read report", "Muat naik dan baca laporan"],
  chooseFile: ["Choose another file", "Pilih fail lain"],
  reportSummary: ["Report summary", "Ringkasan laporan"],
  reportDemo: ["DEMO: these readings are preset sample values.", "DEMO: bacaan ini ialah nilai contoh yang ditetapkan."],
  readings: ["Readings found", "Bacaan ditemui"],
  bloodSugar: ["Blood sugar", "Gula darah"], hba1c: ["HbA1c", "HbA1c"], ldl: ["LDL cholesterol", "Kolesterol LDL"],
  cBp: ["High blood pressure", "Darah tinggi"], cDm: ["Diabetes", "Kencing manis"], cChol: ["High cholesterol", "Kolesterol tinggi"],
  sugTick: ["Suggestion: Tick {c} in your health profile, and check with your doctor.", "Cadangan: Tandakan {c} dalam profil kesihatan anda, dan semak dengan doktor."],
  sugNone: ["Your readings are in the normal range. Keep it up!", "Bacaan anda dalam julat normal. Teruskan!"],
  aiCheck: ["Read by AI. Please check these numbers against your report.", "Dibaca oleh AI. Sila semak nombor ini dengan laporan anda."],
  reportPrivacy: ["Your report is sent to Google Gemini to read the numbers. It is not saved by MakanSihat.", "Laporan anda dihantar kepada Google Gemini untuk membaca nombor. Ia tidak disimpan oleh MakanSihat."],
  readingReport: ["Reading your report…", "Membaca laporan anda…"],
  reportFailed: ["Could not read the report. Please try again.", "Tidak dapat membaca laporan. Sila cuba lagi."],
  reportBusy: ["Too many requests right now. Please wait a minute and try again.", "Terlalu banyak permintaan sekarang. Sila tunggu seminit dan cuba lagi."],
  notReport: ["This doesn't look like a health report. Please choose a clear photo or PDF of your report.", "Ini tidak kelihatan seperti laporan kesihatan. Sila pilih foto jelas atau PDF laporan anda."],
  noReadings: ["No blood pressure, blood sugar or cholesterol found. Try a clearer photo.", "Tiada tekanan darah, gula darah atau kolesterol dijumpai. Cuba foto yang lebih jelas."],
  fileTooBig: ["This PDF is too big. Please use a PDF under 3 MB, or a photo.", "PDF ini terlalu besar. Sila guna PDF bawah 3 MB, atau foto."],
  bloodPressure: ["Blood pressure", "Tekanan darah"],
  fastingSugar: ["Fasting blood sugar", "Gula darah berpuasa"],
  totalChol: ["Total cholesterol", "Kolesterol keseluruhan"],
  high: ["High", "Tinggi"], normal: ["Normal", "Normal"],
  suggestion: ["Suggestion: Tick High blood pressure and High cholesterol in your health profile.", "Cadangan: Tandakan Darah tinggi dan Kolesterol tinggi dalam profil kesihatan anda."],
  updateProfile: ["Update my health profile", "Kemas kini profil kesihatan"],
  done: ["Done", "Selesai"],
  profileUpdated: ["Health profile updated", "Profil kesihatan dikemas kini"],
} as const;

export type Key = keyof typeof S;

export function useT() {
  const lang = useLang();
  return (key: Key, vars?: Record<string, string | number>) => {
    let s: string = S[key][lang === "ms" ? 1 : 0];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
}

// ---------------------------------------------------------------- components

export function Screen({ children, nav = false }: { children: React.ReactNode; nav?: boolean }) {
  return (
    <div className="g-app">
      <div className={`g-frame ${nav ? "g-hasnav" : ""}`}>{children}</div>
      {nav && <BottomNav />}
    </div>
  );
}

export function TopBar({ title, back }: { title: string; back?: string | (() => void) }) {
  const navigate = useNavigate();
  return (
    <div className="g-topbar">
      {back && (
        <button type="button" className="g-back" aria-label="Back" onClick={() => (typeof back === "function" ? back() : navigate(back))}>
          <Icon name="back" size={28} color={C.text} />
        </button>
      )}
      <p className="t-h2 c-text" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</p>
    </div>
  );
}

function BottomNav() {
  const t = useT();
  const items: { to: string; label: Key; icon: IconName }[] = [
    { to: "/", label: "navHome", icon: "home" },
    { to: "/add", label: "navAdd", icon: "plusCircle" },
    { to: "/progress", label: "navProgress", icon: "chart" },
    { to: "/profile", label: "navProfile", icon: "user" },
  ];
  return (
    <nav className="g-nav" aria-label="Main">
      {items.map((it) => (
        <NavLink key={it.to} to={it.to} end={it.to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>
          {({ isActive }) => (
            <>
              <Icon name={it.icon} size={26} color={isActive ? C.primary : C.muted} />
              <span>{t(it.label)}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export function Button({ children, onClick, secondary, disabled, type = "button" }: { children: React.ReactNode; onClick?: () => void; secondary?: boolean; disabled?: boolean; type?: "button" | "submit" }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`g-btn ${secondary ? "g-btn-secondary" : "g-btn-primary"}`}>
      {children}
    </button>
  );
}

export function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick?: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`g-chip ${on ? "on" : "off"}`}>
      {children}
    </button>
  );
}

export function FoodCard({ name, detail, onClick }: { name: string; detail: string; onClick?: () => void }) {
  return (
    <button type="button" className="g-food" onClick={onClick}>
      <span className="g-avatar">{(name.trim()[0] ?? "?").toUpperCase()}</span>
      <span className="g-foodtext">
        <p className="t-bodystrong c-text">{name}</p>
        <p className="t-small c-muted">{detail}</p>
      </span>
      <Icon name="chevron" size={22} color={C.muted} />
    </button>
  );
}

/** Today's-limits bar. Normal green, near (over 80%) amber, over the limit red. */
export function ProgressBar({ label, value, limit, unit, note }: { label: string; value: number; limit: number; unit: string; note?: string }) {
  const share = value / limit;
  const color = share > 1 ? C.avoid : share > 0.8 ? C.caution : C.primary;
  const fmt = (n: number) => Math.round(n).toLocaleString("en-MY");
  return (
    <div className="g-bar">
      <div className="g-bar-row">
        <span style={{ fontWeight: 500, color: C.text }}>{label}</span>
        <span style={{ color: share > 1 ? C.avoid : C.muted }}>{fmt(value)} / {fmt(limit)} {unit}</span>
      </div>
      <div className="g-bar-track">
        <div className="g-bar-fill" style={{ width: `${Math.min(share, 1) * 100}%`, background: color }} />
      </div>
      {note && <p className="t-caption c-muted">{note}</p>}
    </div>
  );
}

export type Verdict = "good" | "less" | "avoid";
export const VERDICT: Record<Verdict, { bg: string; fg: string; icon: IconName; label: Key; tips: Key; result: Meal["result"] }> = {
  good: { bg: C.primaryLight, fg: C.primary, icon: "checkCircle", label: "good", tips: "tipsGood", result: "Good" },
  less: { bg: C.cautionLight, fg: C.cautionText, icon: "alert", label: "less", tips: "tipsLess", result: "Eat less" },
  avoid: { bg: C.avoidLight, fg: C.avoid, icon: "xCircle", label: "avoid", tips: "tipsAvoid", result: "Avoid" },
};

export function ResultBadge({ verdict }: { verdict: Verdict }) {
  const t = useT();
  const v = VERDICT[verdict];
  return (
    <span className="g-badge" style={{ background: v.bg, color: v.fg }}>
      {verdict === "good" ? <BigCheckCircle /> : verdict === "less" ? <BigAlert /> : <Icon name="xCircle" size={26} color={C.avoid} />}
      {t(v.label)}
    </span>
  );
}
function BigCheckCircle() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden>
      <path d="M22.75 13C22.75 18.3848 18.3848 22.75 13 22.75C7.61522 22.75 3.25 18.3848 3.25 13C3.25 7.61522 7.61522 3.25 13 3.25C18.3848 3.25 22.75 7.61522 22.75 13Z" strokeWidth="2" stroke={C.primary} />
      <path d="M8.66666 13.5417L11.5917 16.4667L17.3333 10.4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" stroke={C.primary} />
    </svg>
  );
}
function BigAlert() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden>
      <path d="M22.75 13C22.75 18.3848 18.3848 22.75 13 22.75C7.61522 22.75 3.25 18.3848 3.25 13C3.25 7.61522 7.61522 3.25 13 3.25C18.3848 3.25 22.75 7.61522 22.75 13Z" strokeWidth="2" stroke={C.cautionText} />
      <path d="M13 8.125V14.0833M13 17.875V17.8858" strokeWidth="2.5" strokeLinecap="round" stroke={C.cautionText} />
    </svg>
  );
}

export function Disclaimer({ tight }: { tight?: boolean }) {
  const t = useT();
  return (
    <div className="g-disclaimer" style={tight ? { paddingTop: 8, paddingBottom: 8 } : undefined}>
      <Icon name="info" size={22} color={C.muted} />
      <p className="c-muted">{t("guidance")}</p>
    </div>
  );
}

export function DemoNotice({ text }: { text: string }) {
  return (
    <div className="g-demo">
      <Icon name="alert" size={22} color={C.cautionText} />
      <p className="c-caution">{text}</p>
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="g-toggle" onClick={onChange}>
      <svg width="52" height="32" viewBox="0 0 52 32" fill="none" aria-hidden>
        <rect width="52" height="32" rx="16" fill={on ? C.primary : C.border} />
        <circle cx={on ? 36 : 16} cy="16" r="13" fill="white" />
      </svg>
    </button>
  );
}

// ---------------------------------------------------------------- food text and the meal-check rule

export type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack";
export const MEAL_KEY: Record<MealType, Key> = { Breakfast: "breakfast", Lunch: "lunch", Dinner: "dinner", Snack: "snack" };

export const fName = (f: Food, lang: Lang) => (lang === "ms" && f.nameBm ? f.nameBm : f.name);

const COUNT = (n: number) => {
  const whole = Math.floor(n);
  const half = n - whole >= 0.5;
  if (!whole && half) return "½";
  return half ? `${whole}½` : String(whole);
};

/** The portion text for a count of servings, e.g. "1 plate", "½ plate", "1½ plates", "2 scoops"; BM "1½ pinggan". */
export function portionText(f: Food, servings: number, lang: Lang): string {
  const base = (lang === "ms" && f.portionBm ? f.portionBm : f.portion).trim();
  const m = base.match(/^(\d+(?:\.\d+)?)\s+(.*)$/);
  const per = m ? Number(m[1]) : 1;
  let word = m ? m[2] : base;
  const total = per * servings;
  if (lang === "en") {
    const singular = per > 1 ? word.replace(/(ss|ch|sh|x)es$/, "$1").replace(/([^s])s$/, "$1") : word;
    const plural = /fish$/.test(singular) ? singular : /(ss|ch|sh|x)$/.test(singular) ? singular + "es" : singular + "s";
    word = total > 1 ? plural : singular;
  }
  return `${COUNT(total)} ${word}`;
}

/** "1 plate (230 g)". */
export const eatenText = (f: Food, servings: number, lang: Lang) => `${portionText(f, servings, lang)} (${Math.round(f.grams * servings)} g)`;

// Carbohydrate for Type 2 diabetes: 50% of 1,900 kcal = 238 g/day (CPG T2DM 6th ed., 45–60%; never below 130 g). Expert review, 7 Dec 2026.
export const LIMITS = { calories: 1900, sodium: 2000, sugar: 47, satFat: 21, fat: 63, carbs: 238 };
type Nut = keyof typeof LIMITS;
export const amounts = (f: Food, servings: number): Record<Nut, number> => ({
  calories: f.calories * servings,
  sodium: f.sodiumMg * servings,
  // No data (null) counts as 0 in totals; the Portion screen shows "No data" instead.
  sugar: (f.sugarG ?? 0) * servings,
  satFat: (f.satFatG ?? 0) * servings,
  fat: f.totalFatG * servings,
  carbs: f.carbsG * servings,
});
const NUT_WORD: Record<Nut, Key> = { calories: "n_calories", sodium: "n_salt", sugar: "n_sugar", satFat: "n_satfat", fat: "n_fat", carbs: "n_carbs" };
// Food groups for food-specific tips and the snack carb guide (tester feedback, 20 Dec 2026).
const SNACK_FOODS = ["Curry puff", "Banana fritters", "Fried spring roll", "Fresh spring roll", "Doughnut", "Apam balik", "Kuih seri muka"];
const DRINKS = ["Teh tarik", "Rose syrup drink", "Plain tea (no sugar)"];
const RICE_NOODLE = ["Nasi lemak", "Mi goreng mamak", "Chicken rice (roasted chicken)", "Char kuey teow", "Nasi kerabu (set)", "Curry mee", "Nasi ayam penyet", "Lor mai kai"];
const SAMBAL = ["Nasi lemak", "Nasi ayam penyet", "Nasi kerabu (set)", "Mi goreng mamak"];
const FRIED = ["Fried chicken", "Nasi ayam penyet", "Banana fritters", "Fried spring roll", "Doughnut", "Curry puff", "Roti canai", "Mi goreng mamak", "Char kuey teow"];
const VEG = ["Mixed vegetables"];
/** Kuih and fried snacks use the 15 g snack carb guide whatever meal they are logged under. */
export const isSnackFood = (f: Food) => SNACK_FOODS.includes(f.name);

/** Tips that fit this nutrient AND this food (no "less rice" for a doughnut, no "teh tarik" for oats). */
function tipsFor(k: Nut, f: Food): Key[] {
  const n = f.name, snack = SNACK_FOODS.includes(n), drink = DRINKS.includes(n);
  switch (k) {
    case "sodium":
      return SAMBAL.includes(n) ? ["t_salt1", "t_salt2"] : ["t_salt2", "t_salt3"];
    case "sugar":
      if (n === "Teh tarik") return ["t_sugar2", "t_sugar3"];
      if (n === "Rose syrup drink") return ["t_sugar4"];
      if (n === "Oats with banana") return ["t_sugar5"];
      return snack ? ["t_snack1", "t_snack2"] : ["t_sugar6"];
    case "satFat":
      return n === "Fried chicken" || n === "Nasi ayam penyet" ? ["t_fat1", "t_satfat"] : ["t_satfat", ...(FRIED.includes(n) ? (["t_fat3"] as Key[]) : [])];
    case "fat":
      if (n === "Fried chicken" || n === "Nasi ayam penyet") return ["t_fat1", "t_fat2"];
      return FRIED.includes(n) ? ["t_fat3", "t_fat2"] : ["t_fat2"];
    case "calories":
      return snack ? ["t_snack1"] : ["t_cal1"];
    case "carbs":
      if (snack) return ["t_snack1", "t_snack2"];
      if (drink) return ["t_sugar6"];
      return RICE_NOODLE.includes(n) ? ["t_carbs2", "t_carbs1"] : ["t_carbs2", "t_cal1"];
  }
}
function goodTips(f: Food): Key[] {
  const n = f.name;
  if (DRINKS.includes(n)) return ["t_drink1"];
  if (VEG.includes(n)) return ["t_veg1"];
  if (SNACK_FOODS.includes(n)) return ["t_snack1"];
  if (SAMBAL.includes(n)) return ["t_good1", "t_good2"];
  return ["t_good1", "t_water"];
}

export const hasDiabetes = (p?: Profile) => !!p?.diabetes;
const keysFor = (p?: Profile): Nut[] => (hasDiabetes(p) ? ["sodium", "sugar", "satFat", "fat", "calories", "carbs"] : ["sodium", "sugar", "satFat", "fat", "calories"]);

/** Local calendar day, e.g. "2026-12-10". */
export const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function dayTotals(meals: Meal[], foods: Food[], date: string) {
  const sum: Record<Nut, number> = { calories: 0, sodium: 0, sugar: 0, satFat: 0, fat: 0, carbs: 0 };
  for (const m of meals) {
    if (m.date !== date) continue;
    const f = foods.find((x) => x.name === m.food);
    if (!f) continue;
    const a = amounts(f, m.portion);
    for (const k of Object.keys(sum) as Nut[]) sum[k] += a[k];
  }
  return sum;
}

// Per-meal carbohydrate guide for Type 2 diabetes (expert review, 7 Dec 2026): 4–5 exchanges (60–75 g) per main meal, 1 exchange (15 g) per snack.
export const CARB_GUIDE = { main: 75, snack: 15 };

/**
 * share = nutrient ÷ daily limit. Good if every share ≤ 35%, Eat less if the highest is 35–50%,
 * Avoid if the highest is over 50% or today's meals plus this one go over any daily limit.
 */

export function mealCheck(f: Food, servings: number, today: Record<Nut, number>, profile?: Profile, mealType?: MealType) {
  const a = amounts(f, servings);
  const keys = keysFor(profile);
  const isSnack = mealType === "Snack" || isSnackFood(f);
  const carbGuide = isSnack ? CARB_GUIDE.snack : CARB_GUIDE.main;
  const shares = keys
    .map((k) => {
      const s = a[k] / LIMITS[k];
      // Carbs: above the per-meal guide is at least Eat less; Avoid still starts at 50% of the daily limit.
      if (k === "carbs") return { k, s: a.carbs > carbGuide ? Math.max(s, 0.351) : Math.min(s, 0.35) };
      return { k, s };
    })
    .sort((x, y) => y.s - x.s);
  const overDay = keys.find((k) => today[k] + a[k] > LIMITS[k]);
  const top = shares[0];
  // No data for sugar or saturated fat: we can't confirm the food is Good, so it is at least Eat less.
  const missing: Nut[] = [...(f.sugarG == null ? (["sugar"] as Nut[]) : []), ...(f.satFatG == null ? (["satFat"] as Nut[]) : [])];
  let verdict: Verdict = top.s > 0.5 || overDay ? "avoid" : top.s > 0.35 ? "less" : "good";
  if (verdict === "good" && missing.length) verdict = "less";
  return { verdict, shares, overDay, missing, amounts: a, carbGuide, isSnack };
}

/** The reasons and tips shown on the Meal check screen. Up to 3 reasons, so a carb warning is not hidden. */
export function explain(check: ReturnType<typeof mealCheck>, t: ReturnType<typeof useT>, f: Food) {
  const reasons: string[] = [];
  let tips: Key[] = [];
  if (check.overDay) {
    reasons.push(t("rOver", { n: t(NUT_WORD[check.overDay]) }));
    tips.push(...tipsFor(check.overDay, f));
  }
  // Over the per-meal carb guide is listed first so it is never cut off (e.g. Nasi ayam penyet).
  const ordered = [...check.shares].sort((x, y) => Number(y.k === "carbs" && y.s > 0.35) - Number(x.k === "carbs" && x.s > 0.35));
  for (const s of ordered) {
    if (reasons.length >= 3 || s.s <= 0.35) break;
    if (s.k === check.overDay) continue;
    reasons.push(
      s.k === "carbs"
        ? t("rCarbMeal", { g: Math.round(check.amounts.carbs), max: check.carbGuide, m: t(check.isSnack ? "n_snackMeal" : "n_mainMeal") })
        : t("rHigh", { n: t(NUT_WORD[s.k]), p: Math.round(s.s * 100) }),
    );
    tips.push(...tipsFor(s.k, f));
  }
  if (check.missing.length && reasons.length < 3) {
    reasons.push(t("rNoData", { n: check.missing.map((k) => t(NUT_WORD[k])).join(t("and")) }));
    const had = tips.length;
    tips.push("t_noData");
    if (!had) tips.push(...goodTips(f).filter((k) => k !== "t_good2"));
  }
  if (!reasons.length) {
    reasons.push(t("rGood1"), t("rGood2"));
    tips = goodTips(f);
  }
  return { reasons, tips: Array.from(new Set(tips)).slice(0, 3) };
}

/** "For BP + cholesterol" / "Darah tinggi + kolesterol" on Home. */
export function conditionLabel(p: Profile | undefined, lang: Lang): string {
  const parts: string[] = [];
  if (lang === "ms") {
    if (p?.highBloodPressure) parts.push("darah tinggi");
    if (p?.diabetes) parts.push("kencing manis");
    if (p?.highCholesterol) parts.push("kolesterol");
    const s = parts.join(" + ");
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }
  if (p?.highBloodPressure) parts.push("BP");
  if (p?.diabetes) parts.push("diabetes");
  if (p?.highCholesterol) parts.push("cholesterol");
  return parts.length ? `For ${parts.join(" + ")}` : "";
}

/** Oldest first (meals arrive newest first). */
export const chronological = (meals: Meal[]) => [...meals].sort((a, b) => Number(a.id) - Number(b.id));
