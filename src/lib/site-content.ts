export const siteContent = {
  couple: { firstName: "Ana Carolina", secondName: "Tiago" }, wedding: { date: "2027-08-08T15:00:00-03:00" }, demoMode: !process.env.NEXT_PUBLIC_SUPABASE_URL,
  gifts: [
    { id:"jogo-tacas", name:"Jogo de taças", category:"Mesa", description:"Um mimo para os nossos brindes futuros.", desired:1, available:1, icon:"♧" },
    { id:"jogo-cama", name:"Jogo de cama", category:"Casa", description:"Conforto para o nosso novo lar.", desired:2, available:2, icon:"✦" },
    { id:"panela", name:"Panela de ferro", category:"Cozinha", description:"Para as receitas que ainda vamos descobrir.", desired:1, available:1, icon:"◒" },
    { id:"jogo-pratos", name:"Jogo de pratos", category:"Mesa", description:"Para reunir quem amamos à mesa.", desired:1, available:0, icon:"◎" },
    { id:"toalhas", name:"Kit de toalhas", category:"Casa", description:"Pequenos cuidados para a rotina.", desired:2, available:2, icon:"❋" },
    { id:"utensilios", name:"Utensílios de cozinha", category:"Cozinha", description:"Essenciais para nossa nova cozinha.", desired:1, available:1, icon:"⌇" },
  ],
  messages: [ { name:"Família", text:"Que a nova jornada de vocês seja sempre repleta de amor, leveza e bons encontros.", date:"Em breve" }, { name:"Amigos", text:"Estamos muito felizes em celebrar este dia tão especial ao lado de vocês.", date:"Em breve" } ],
} as const;
