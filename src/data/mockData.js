export const initialMonitors = [
  { id: "m1", name: "Ana Beatriz Costa", subject: "Programação I", course: "Sistemas de Informação", availability: "Seg a qua • 14h às 17h", initials: "AC", color: "violet", rating: "4,9" },
  { id: "m2", name: "Lucas Almeida", subject: "Banco de Dados", course: "Ciência da Computação", availability: "Ter e qui • 9h às 12h", initials: "LA", color: "blue", rating: "4,8" },
  { id: "m3", name: "Mariana Oliveira", subject: "Engenharia de Software", course: "Sistemas de Informação", availability: "Qua e sex • 13h às 16h", initials: "MO", color: "orange", rating: "5,0" },
  { id: "m4", name: "Pedro Henrique Lima", subject: "Matemática Discreta", course: "Sistemas de Informação", availability: "Seg e sex • 8h às 11h", initials: "PL", color: "green", rating: "4,7" }
];

export const initialSessions = [
  { id: "s1", title: "Revisão de lógica de programação", subject: "Programação I", monitorId: "m1", monitorName: "Ana Beatriz Costa", studentName: "Kauê Lucas dos Santos Ferreira", date: "2026-11-27", time: "14:00", status: "confirmada", description: "Revisar estruturas condicionais e repetição.", link: "https://meet.google.com/" },
  { id: "s2", title: "Modelagem de dados", subject: "Banco de Dados", monitorId: "m2", monitorName: "Lucas Almeida", studentName: "Kauê Lucas dos Santos Ferreira", date: "2026-11-29", time: "10:00", status: "pendente", description: "Dúvidas sobre DER e cardinalidade.", link: "" },
  { id: "s3", title: "Requisitos funcionais", subject: "Engenharia de Software", monitorId: "m3", monitorName: "Mariana Oliveira", studentName: "Kauê Lucas dos Santos Ferreira", date: "2026-11-20", time: "15:00", status: "cancelada", description: "Exemplos de requisitos funcionais.", link: "" }
];