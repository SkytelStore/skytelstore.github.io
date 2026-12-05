// =====================================================================
//  SKYTEL STORE — الإعدادات
//  هاد الملف الوحيد اللي لازم تعدّله قبل النشر.
// =====================================================================
window.SKYTEL = {
  // من Supabase → Project Settings → API
  SUPABASE_URL: "https://qhxuyyedppfwqlvufivq.supabase.co",        // مثال: "https://abcdxyz.supabase.co"
  SUPABASE_ANON_KEY: "sb_publishable_tVxeZH53LyVMXTC3hDJ49A_ReiF4OMi",   // المفتاح العام (anon / publishable) — مو الـ service_role أبداً

  // أرقام وعناوين الاستلام اللي بتبين للزبون بصفحة المحفظة
  PAY: {
    sham:     "",   // رقم أو كود شام كاش
    syriatel: "",   // رقم سيريتل كاش
    mtn:      "",   // رقم MTN كاش
    usdt:     ""    // عنوان USDT على شبكة TRC20 (بيبلش بحرف T)
  },

  // سعر الصرف (ليرة لكل 1 دولار) — بيستعمل كاقتراح لما توافق على شحن بالليرة
  RATE: 0,

  // رقم الدعم (واتساب)
  SUPPORT: "+963 996 740 815"
};
