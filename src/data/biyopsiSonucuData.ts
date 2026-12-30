export const BIOPSY_RESULT = {
  title: 'Online Patoloji Raporu',
  introduction: 'SDÜ patoloji sonucunu alabilirsiniz',
  smsDescription: 'Biyopsiniz için iki kez SMS alırsınız: Patoloji laboratuvarına giriş yapılınca ve raporunuz uzman doktor tarafından onaylanınca hastane sistemiyle otomatik SMS gönderilir.',
  steps: [
    { title: '1. SMS Bildirimi', text: "Hastanemizde kayıtlı olan telefona SMS bilgilendirme mesajı (şu no'lu raporunuz çıkmıştır mesajı) gider." },
    { title: '2. Rapor Alma', text: "Kendi raporunuzu patoloji sekreterliğimizden gelen SMS'i göstererek alabilirsiniz." },
    { title: '3. E-Nabız Erişimi', text: 'Patoloji raporunuzu e-nabız üzerinden görebilirsiniz.' },
  ],
  phone: '(246) 211 94 24',
  phoneHref: 'tel:+902462119424',
  enabizUrl: 'https://enabiz.gov.tr',
} as const;
