import type {Role} from "./api-client";
export type Identity={id:number;name:string;role:Role};
export type Page<T>={content:T[];totalElements:number;totalPages:number;number:number};
export type Account={id:number;fullName:string;email:string;role:Role;suspended:boolean;country:string|null;region:string|null;city:string|null;createdAt:string|null;businesses:number;advertisements:number};
export type ModuleState={id:string;mode:string;implemented:boolean;locked:boolean};
export type Count={label:string;count:number};
export type Dashboard={counts:Record<string,number>;growth:{date:string;users:number;businesses:number;advertisements:number}[];categories:Count[];islands:Count[];marketCategories:Count[];diaspora:Count[];municipalities:Count[];searches:Count[];noResults:Count[];views:Count[]};
export type CatalogItem={id:string;parent:string|null;name:string;description:string|null;order:number;archived:boolean;records:number};
export type ExpenseInput={description:string;category:string;amount:number;currency:string;expenseDate:string;recurrence:string;notes:string};
export type Expense={id:number;data:ExpenseInput;example:boolean};
export type Ticket={id:number;ownerId:number|null;assignedId:number|null;subject:string;category:string;description:string;status:string;priority:string;example:boolean;createdAt:string;updatedAt:string;messages:{id:number;message:string;internal:boolean;staff:boolean;createdAt:string}[]};
export const adminRoot="/api/backend/admin";
export const adminGroups=[
 {label:"Geral",items:[["","Visão geral"],["estatisticas","Estatísticas"]]},
 {label:"Gestão da plataforma",items:[["users","Utilizadores"],["negocios","Analisar negócios"],["mercado","Mercado"],["atividades","Aulas e Atividades"],["categorias","Categorias"],["geografia","Geografia"]]},
 {label:"Conteúdos",items:[["conteudos","Página inicial"],["destaques","Destaques"],["comunicados","Comunicados"],["modulos","Módulos"]]},
 {label:"Operações",items:[["denuncias","Denúncias"],["suporte","Suporte"],["infraestrutura","Infraestrutura"],["financas","Finanças"]]},
 {label:"Administração",items:[["permissoes","Administradores e permissões"],["auditoria","Registo de atividades"],["configuracoes","Configurações"]]}
] as const;
const superSections=["conteudos","comunicados","modulos","infraestrutura","financas","permissoes","auditoria","configuracoes"];
export function allowedSection(role:Role,id:string){if(role==="SUPER_ADMIN")return adminGroups.some(g=>g.items.some(i=>i[0]===id));if(role==="ADMIN")return !superSections.includes(id)&&adminGroups.some(g=>g.items.some(i=>i[0]===id));return role==="MODERATOR"&&["","estatisticas","negocios","mercado","atividades","denuncias","suporte"].includes(id);}
export const stateLabels:Record<string,string>={ACTIVE:"Ativo",SUSPENDED:"Suspenso",PENDING:"Pendente",APPROVED:"Aprovado",REJECTED:"Rejeitado",DRAFT:"Rascunho",PUBLISHED:"Publicado",PAUSED:"Pausado",EXPIRED:"Expirado",COMPLETED:"Concluído",REMOVED:"Removido",NEW:"Novo",REVIEW:"Em análise",WAITING:"A aguardar resposta",RESOLVED:"Resolvido",CLOSED:"Encerrado",LOW:"Baixa",NORMAL:"Normal",HIGH:"Alta",ONCE:"Única",MONTHLY:"Mensal",YEARLY:"Anual",hidden:"Oculto",preview:"Prévia",functional:"Publicado",HEALTHY:"Operacional",UNAVAILABLE:"Indisponível",NOT_CONFIGURED:"Não configurado"};
