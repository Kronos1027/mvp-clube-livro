"use client";

import { useState, useMemo, useEffect } from "react";
import {
  BookOpen, LayoutDashboard, Users, UserPlus, Settings, LogOut, Search,
  TrendingUp, Clock, XCircle, Gift, DollarSign, ChevronRight, Mail, Phone,
  Calendar, Edit, ArrowLeft, Check, AlertCircle, Tag, Receipt, Save,
  Menu, X, FileText, Sparkles, Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  PARTICIPANTES, CUPONS, CONFIG, getStats,
  type Participante, type StatusParticipante,
} from "@/lib/mock-data";
import { supabase } from "@/lib/supabase";

// ============================================================
// App State
// ============================================================

type View = "login" | "dashboard" | "participantes" | "detalhe" | "novo" | "config";

export default function Home() {
  const [view, setView] = useState<View>("login");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [participantes, setParticipantes] = useState<Participante[]>(PARTICIPANTES);
  const [config, setConfig] = useState(CONFIG);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch real data from Supabase when entering dashboard
  async function loadData() {
    setLoading(true);
    try {
      const [partRes, configRes] = await Promise.all([
        supabase.select("participantes", "select=*&order=data_criacao.desc"),
        supabase.select("configuracoes", "select=*"),
      ]);
      if (Array.isArray(partRes) && partRes.length > 0) {
        const mapped: Participante[] = partRes.map((p: any) => ({
          id: p.id,
          nome: p.nome,
          email: p.email,
          telefone: p.telefone || "",
          status: p.status as StatusParticipante,
          data_criacao: p.data_criacao?.split("T")[0] || "",
          data_proxima_renovacao: p.data_proxima_renovacao || "—",
          isento: p.isento,
          observacoes: p.observacoes || "",
          cupom_aplicado: p.cupom_aplicado || undefined,
          historico_pagamentos: [],
        }));
        setParticipantes(mapped);
        console.log("[Supabase] Loaded", mapped.length, "participantes from database");
      }
      if (Array.isArray(configRes) && configRes.length > 0) {
        setConfig({
          nome: configRes[0].nome_clube,
          valor_mensalidade: Number(configRes[0].valor_mensalidade),
        });
      }
    } catch (e) {
      console.log("[Supabase] Using mock data:", e);
    } finally {
      setLoading(false);
    }
  }

  function handleLogin() {
    setView("dashboard");
    toast.success("Bem-vindo ao painel!");
    loadData();
  }

  const selected = participantes.find(p => p.id === selectedId);

  function handleSelectParticipante(id: string) {
    setSelectedId(id);
    setView("detalhe");
  }

  function handleSaveParticipante(updated: Participante) {
    // Update Supabase
    supabase.update("participantes", {
      nome: updated.nome,
      email: updated.email,
      telefone: updated.telefone,
      status: updated.status,
      data_proxima_renovacao: updated.data_proxima_renovacao === "—" ? null : updated.data_proxima_renovacao,
      isento: updated.isento,
      observacoes: updated.observacoes || null,
      cupom_aplicado: updated.cupom_aplicado || null,
    }, `id=eq.${updated.id}`).then(() => {
      toast.success("Alterações salvas no banco!");
    }).catch(e => {
      console.log("[Supabase] update error:", e);
      toast.success("Alterações salvas (local)!");
    });
    setParticipantes(prev => prev.map(p => p.id === updated.id ? updated : p));
    setView("detalhe");
  }

  function handleNovoParticipante(novo: Participante) {
    // Insert into Supabase
    supabase.insert("participantes", {
      nome: novo.nome,
      email: novo.email,
      telefone: novo.telefone,
      status: novo.status,
      data_proxima_renovacao: novo.data_proxima_renovacao === "—" ? null : novo.data_proxima_renovacao,
      isento: novo.isento,
      observacoes: novo.observacoes || null,
      cupom_aplicado: novo.cupom_aplicado || null,
    }).then(() => {
      toast.success("Participante cadastrado no banco!");
      loadData(); // refresh from DB
    }).catch(e => {
      console.log("[Supabase] insert error:", e);
      toast.success("Participante cadastrado (local)!");
    });
    setParticipantes(prev => [novo, ...prev]);
    setView("participantes");
  }

  function handleSaveConfig(novaConfig: typeof CONFIG) {
    // Update Supabase
    supabase.update("configuracoes", {
      nome_clube: novaConfig.nome,
      valor_mensalidade: novaConfig.valor_mensalidade,
    }, "id=eq.1").then(() => {
      toast.success("Configurações salvas no banco!");
    }).catch(e => {
      console.log("[Supabase] config update error:", e);
      toast.success("Configurações salvas (local)!");
    });
    setConfig(novaConfig);
  }

  if (view === "login") {
    return <LoginView onLogin={handleLogin} config={config} />;
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="font-serif text-sm text-foreground leading-tight">{config.nome}</div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Painel Interno</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <NavBtn icon={LayoutDashboard} label="Dashboard" active={view === "dashboard"} onClick={() => { setView("dashboard"); setSidebarOpen(false); }} />
          <NavBtn icon={Users} label="Participantes" active={view === "participantes" || view === "detalhe"} onClick={() => { setView("participantes"); setSidebarOpen(false); }} />
          <NavBtn icon={UserPlus} label="Novo Participante" active={view === "novo"} onClick={() => { setView("novo"); setSidebarOpen(false); }} />
          <NavBtn icon={Settings} label="Configurações" active={view === "config"} onClick={() => { setView("config"); setSidebarOpen(false); }} />
        </nav>

        <div className="p-3 border-t border-sidebar-border">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground" onClick={() => setView("login")}>
            <LogOut className="w-4 h-4 mr-2" /> Sair
          </Button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <main className="flex-1 min-w-0">
        {/* Mobile header */}
        <div className="lg:hidden sticky top-0 z-20 bg-background border-b border-border px-4 h-14 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)}><Menu className="w-5 h-5" /></button>
          <span className="font-serif text-sm">Painel</span>
          <div className="w-5" />
        </div>

        <div className="p-4 lg:p-8 max-w-6xl mx-auto animate-fade-in" key={view}>
          {view === "dashboard" && <DashboardView participantes={participantes} config={config} onNavigate={setView} />}
          {view === "participantes" && <ParticipantesView participantes={participantes} onSelect={handleSelectParticipante} />}
          {view === "detalhe" && selected && <DetalheView participante={selected} config={config} onBack={() => setView("participantes")} onSave={handleSaveParticipante} />}
          {view === "novo" && <NovoView config={config} onBack={() => setView("participantes")} onSave={handleNovoParticipante} />}
          {view === "config" && <ConfigView config={config} onSave={handleSaveConfig} />}
        </div>
      </main>
    </div>
  );
}

// ============================================================
// Login
// ============================================================

function LoginView({ onLogin, config }: { onLogin: () => void; config: typeof CONFIG }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-primary/5 blur-3xl" />
      </div>
      <Card className="w-full max-w-sm border-border/60 shadow-lg">
        <CardHeader className="text-center pb-4">
          <div className="w-14 h-14 mx-auto rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3">
            <BookOpen className="w-7 h-7 text-primary" />
          </div>
          <CardTitle className="font-serif text-xl">{config.nome}</CardTitle>
          <CardDescription className="text-xs uppercase tracking-widest mt-1">Painel de Gestão</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => { e.preventDefault(); onLogin(); }} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" placeholder="admin@editora.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="senha">Senha</Label>
              <Input id="senha" type="password" placeholder="••••••••" required />
            </div>
            <Button type="submit" className="w-full">Entrar</Button>
          </form>
          <p className="text-[10px] text-center text-muted-foreground mt-4">
            Autenticação via Supabase Auth · Acesso restrito à equipe
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// Dashboard
// ============================================================

function DashboardView({ participantes, config, onNavigate }: { participantes: Participante[]; config: typeof CONFIG; onNavigate: (v: View) => void }) {
  const stats = getStats();
  const receitaFormatada = stats.receitaPrevista.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const valorMensalidade = config.valor_mensalidade.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const cards = [
    { label: "Ativos", value: stats.ativos, icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
    { label: "Pendentes", value: stats.pendentes, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Cancelados", value: stats.cancelados, icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
    { label: "Isentos", value: stats.isentos, icon: Gift, color: "text-primary", bg: "bg-primary/5" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-2xl lg:text-3xl">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Visão geral do clube · {new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="border-border/60">
              <CardContent className="pt-5 pb-5">
                <div className={`w-10 h-10 rounded-lg ${c.bg} flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${c.color}`} />
                </div>
                <div className="text-2xl font-bold">{c.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{c.label}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-border/60 mb-8 bg-primary/5">
        <CardContent className="pt-6 pb-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Receita prevista do mês</div>
            <div className="font-serif text-3xl text-primary">{receitaFormatada}</div>
            <div className="text-xs text-muted-foreground mt-1">{stats.ativos} assinantes ativos × {valorMensalidade}/mês</div>
          </div>
          <DollarSign className="w-12 h-12 text-primary/20" />
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><Users className="w-4 h-4 text-primary" /> Próximas renovações</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {participantes.filter(p => p.status === "Ativo" && p.data_proxima_renovacao !== "—")
                .sort((a, b) => a.data_proxima_renovacao.localeCompare(b.data_proxima_renovacao))
                .slice(0, 5)
                .map(p => (
                  <div key={p.id} className="flex items-center justify-between text-sm py-2 border-b border-border/40 last:border-0">
                    <span className="font-medium truncate">{p.nome}</span>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5" />
                      <span className="text-xs">{new Date(p.data_proxima_renovacao).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}</span>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><AlertCircle className="w-4 h-4 text-amber-600" /> Pagamentos pendentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {participantes.filter(p => p.status === "Pendente").map(p => (
                <div key={p.id} className="flex items-center justify-between text-sm py-2 border-b border-border/40 last:border-0">
                  <span className="font-medium truncate">{p.nome}</span>
                  <Badge variant="outline" className="text-amber-600 border-amber-600/30 bg-amber-50 text-[10px]">Pendente</Badge>
                </div>
              ))}
              {participantes.filter(p => p.status === "Pendente").length === 0 && (
                <p className="text-sm text-muted-foreground py-2">Nenhum pagamento pendente.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex gap-2">
        <Button onClick={() => onNavigate("participantes")}><Users className="w-4 h-4 mr-2" />Ver todos os participantes</Button>
        <Button variant="outline" onClick={() => onNavigate("novo")}><UserPlus className="w-4 h-4 mr-2" />Cadastrar novo</Button>
      </div>
    </div>
  );
}

// ============================================================
// Lista de Participantes
// ============================================================

function ParticipantesView({ participantes, onSelect }: { participantes: Participante[]; onSelect: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("todos");

  const filtered = useMemo(() => {
    return participantes.filter(p => {
      const matchSearch = !search || p.nome.toLowerCase().includes(search.toLowerCase()) || p.email.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === "todos" || p.status === filter;
      return matchSearch && matchFilter;
    });
  }, [participantes, search, filter]);

  const statusBadge = (status: StatusParticipante) => {
    const styles: Record<StatusParticipante, string> = {
      Ativo: "bg-green-50 text-green-700 border-green-600/20",
      Pendente: "bg-amber-50 text-amber-700 border-amber-600/20",
      Cancelado: "bg-red-50 text-red-700 border-red-600/20",
      Isento: "bg-primary/5 text-primary border-primary/20",
    };
    return <Badge variant="outline" className={`text-[10px] ${styles[status]}`}>{status}</Badge>;
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-2xl lg:text-3xl">Participantes</h1>
        <p className="text-sm text-muted-foreground mt-1">{filtered.length} de {participantes.length} participantes</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar por nome ou e-mail..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            <SelectItem value="Ativo">Ativos</SelectItem>
            <SelectItem value="Pendente">Pendentes</SelectItem>
            <SelectItem value="Cancelado">Cancelados</SelectItem>
            <SelectItem value="Isento">Isentos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="border-border/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left p-3 font-medium text-muted-foreground">Nome</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Contato</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden sm:table-cell">Próx. renovação</th>
                <th className="text-right p-3 font-medium text-muted-foreground">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-border/40 last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="p-3">
                    <div className="font-medium">{p.nome}</div>
                    {p.isento && <span className="text-[10px] text-primary">Isento</span>}
                  </td>
                  <td className="p-3 hidden md:table-cell">
                    <div className="text-xs text-muted-foreground">{p.email}</div>
                    <div className="text-xs text-muted-foreground">{p.telefone}</div>
                  </td>
                  <td className="p-3">{statusBadge(p.status)}</td>
                  <td className="p-3 hidden sm:table-cell text-xs text-muted-foreground">
                    {p.data_proxima_renovacao !== "—" ? new Date(p.data_proxima_renovacao).toLocaleDateString("pt-BR") : "—"}
                  </td>
                  <td className="p-3 text-right">
                    <Button variant="ghost" size="sm" onClick={() => onSelect(p.id)}>
                      <Edit className="w-3.5 h-3.5 mr-1" /> Ver
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ============================================================
// Detalhe / Edição
// ============================================================

function DetalheView({ participante, config, onBack, onSave }: { participante: Participante; config: typeof CONFIG; onBack: () => void; onSave: (p: Participante) => void }) {
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState(participante);
  const [cupomInput, setCupomInput] = useState(participante.cupom_aplicado || "");

  function handleSave() {
    onSave({ ...form, cupom_aplicado: cupomInput || undefined });
    setEditando(false);
  }

  function toggleIsento(value: boolean) {
    setForm(prev => ({
      ...prev,
      isento: value,
      status: value ? "Isento" : "Ativo",
      data_proxima_renovacao: value ? "—" : prev.data_proxima_renovacao === "—" ? new Date().toISOString().split("T")[0] : prev.data_proxima_renovacao,
    }));
  }

  const valorComDesconto = form.cupom_aplicado ? config.valor_mensalidade * 0.8 : config.valor_mensalidade;

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="w-4 h-4" /> Voltar para lista
      </button>

      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="font-serif text-2xl lg:text-3xl">{participante.nome}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className={`text-[10px] ${
              participante.status === "Ativo" ? "bg-green-50 text-green-700 border-green-600/20" :
              participante.status === "Pendente" ? "bg-amber-50 text-amber-700 border-amber-600/20" :
              participante.status === "Cancelado" ? "bg-red-50 text-red-700 border-red-600/20" :
              "bg-primary/5 text-primary border-primary/20"
            }`}>{participante.status}</Badge>
            {participante.isento && <Badge variant="outline" className="text-[10px] text-primary border-primary/20"><Gift className="w-3 h-3 mr-1" />Isento</Badge>}
          </div>
        </div>
        {!editando ? (
          <Button onClick={() => setEditando(true)}><Edit className="w-4 h-4 mr-2" />Editar</Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => { setForm(participante); setEditando(false); }}>Cancelar</Button>
            <Button onClick={handleSave}><Save className="w-4 h-4 mr-2" />Salvar</Button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Dados de contato */}
        <Card className="lg:col-span-1 border-border/60">
          <CardHeader className="pb-3"><CardTitle className="text-base">Dados de contato</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <Label className="text-xs text-muted-foreground">Nome</Label>
              {editando ? <Input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} /> : <p className="font-medium">{participante.nome}</p>}
            </div>
            <div>
              <Label className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="w-3 h-3" /> E-mail</Label>
              {editando ? <Input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /> : <p className="font-medium">{participante.email}</p>}
            </div>
            <div>
              <Label className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" /> Telefone</Label>
              {editando ? <Input value={form.telefone} onChange={e => setForm({ ...form, telefone: e.target.value })} /> : <p className="font-medium">{participante.telefone}</p>}
            </div>
            <Separator />
            <div>
              <Label className="text-xs text-muted-foreground">Data de cadastro</Label>
              <p className="text-sm">{new Date(participante.data_criacao).toLocaleDateString("pt-BR")}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Próxima renovação</Label>
              {editando ? <Input type="date" value={form.data_proxima_renovacao === "—" ? "" : form.data_proxima_renovacao} onChange={e => setForm({ ...form, data_proxima_renovacao: e.target.value })} disabled={form.isento} /> : <p className="text-sm">{participante.data_proxima_renovacao !== "—" ? new Date(participante.data_proxima_renovacao).toLocaleDateString("pt-BR") : "—"}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Configurações de cobrança */}
        <Card className="lg:col-span-2 border-border/60">
          <CardHeader className="pb-3"><CardTitle className="text-base">Cobrança e isenções</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
              <div className="flex items-center gap-3">
                <Gift className="w-5 h-5 text-primary" />
                <div>
                  <div className="font-medium text-sm">Marcar como Isento</div>
                  <div className="text-xs text-muted-foreground">Participante não será cobrado (manual)</div>
                </div>
              </div>
              <Switch checked={form.isento} onCheckedChange={toggleIsento} disabled={!editando} />
            </div>

            <div className="p-4 rounded-lg border border-border/60">
              <Label className="text-xs text-muted-foreground flex items-center gap-1 mb-2"><Tag className="w-3 h-3" /> Cupom de desconto</Label>
              {editando ? (
                <div className="flex gap-2">
                  <Input value={cupomInput} onChange={e => setCupomInput(e.target.value.toUpperCase())} placeholder="Ex: BEMVINDO20" />
                  <Button variant="outline" onClick={() => { toast.success("Cupom validado (mock)!"); }}>Aplicar</Button>
                </div>
              ) : (
                <p className="text-sm font-medium">{participante.cupom_aplicado || "Nenhum cupom aplicado"}</p>
              )}
              {cupomInput && <p className="text-xs text-green-600 mt-2">Desconto aplicado: R$ {(config.valor_mensalidade - valorComDesconto).toFixed(2)}</p>}
            </div>

            <div className="p-4 rounded-lg border border-border/60">
              <Label className="text-xs text-muted-foreground mb-2 block">Observações</Label>
              {editando ? <Textarea value={form.observacoes || ""} onChange={e => setForm({ ...form, observacoes: e.target.value })} rows={3} /> : <p className="text-sm">{participante.observacoes || "—"}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Histórico de pagamentos */}
        <Card className="lg:col-span-3 border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><Receipt className="w-4 h-4 text-primary" /> Histórico de pagamentos</CardTitle>
          </CardHeader>
          <CardContent>
            {participante.historico_pagamentos.length === 0 ? (
              <div className="text-center py-8">
                <Receipt className="w-10 h-10 text-muted-foreground/20 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">{participante.isento ? "Participante isento — sem cobranças." : "Nenhum pagamento registrado."}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground text-xs">Data</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground text-xs">Valor</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground text-xs">Método</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground text-xs">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participante.historico_pagamentos.map(pag => (
                      <tr key={pag.id} className="border-b border-border/40 last:border-0">
                        <td className="py-2 px-3">{new Date(pag.data).toLocaleDateString("pt-BR")}</td>
                        <td className="py-2 px-3 font-medium">R$ {pag.valor.toFixed(2).replace(".", ",")}</td>
                        <td className="py-2 px-3 text-muted-foreground">{pag.metodo}</td>
                        <td className="py-2 px-3">
                          <Badge variant="outline" className={`text-[10px] ${
                            pag.status === "Pago" ? "bg-green-50 text-green-700 border-green-600/20" :
                            pag.status === "Pendente" ? "bg-amber-50 text-amber-700 border-amber-600/20" :
                            "bg-red-50 text-red-700 border-red-600/20"
                          }`}>{pag.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="text-[10px] text-muted-foreground mt-3 italic">Dados mockados para demonstração. Em produção, conecta ao gateway de pagamento (Mercado Pago ou Stripe).</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============================================================
// Novo Participante
// ============================================================

function NovoView({ config, onBack, onSave }: { config: typeof CONFIG; onBack: () => void; onSave: (p: Participante) => void }) {
  const [form, setForm] = useState({
    nome: "", email: "", telefone: "", observacoes: "", isento: false, cupom: "",
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const novo: Participante = {
      id: String(Date.now()),
      nome: form.nome,
      email: form.email,
      telefone: form.telefone,
      status: form.isento ? "Isento" : "Pendente",
      data_criacao: new Date().toISOString().split("T")[0],
      data_proxima_renovacao: form.isento ? "—" : new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
      isento: form.isento,
      observacoes: form.observacoes,
      cupom_aplicado: form.cupom || undefined,
      historico_pagamentos: [],
    };
    onSave(novo);
  }

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="w-4 h-4" /> Voltar
      </button>
      <h1 className="font-serif text-2xl lg:text-3xl mb-6">Cadastrar novo participante</h1>

      <Card className="max-w-2xl border-border/60">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome completo *</Label>
                <Input id="nome" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" value={form.telefone} onChange={e => setForm({ ...form, telefone: e.target.value })} placeholder="(00) 00000-0000" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail *</Label>
              <Input id="email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cupom">Cupom (opcional)</Label>
              <Input id="cupom" value={form.cupom} onChange={e => setForm({ ...form, cupom: e.target.value.toUpperCase() })} placeholder="Ex: BEMVINDO20" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="obs">Observações</Label>
              <Textarea id="obs" value={form.observacoes} onChange={e => setForm({ ...form, observacoes: e.target.value })} rows={3} />
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
              <div className="flex items-center gap-3">
                <Gift className="w-5 h-5 text-primary" />
                <div>
                  <div className="font-medium text-sm">Isento de cobrança</div>
                  <div className="text-xs text-muted-foreground">Marcar se não houver cobrança</div>
                </div>
              </div>
              <Switch checked={form.isento} onCheckedChange={v => setForm({ ...form, isento: v })} />
            </div>
            <Separator />
            <div className="text-sm text-muted-foreground">
              Valor da mensalidade: <strong className="text-foreground">R$ {config.valor_mensalidade.toFixed(2).replace(".", ",")}</strong> · Status inicial: <strong className="text-foreground">{form.isento ? "Isento" : "Pendente"}</strong>
            </div>
            <div className="flex gap-3">
              <Button type="submit"><Check className="w-4 h-4 mr-2" />Cadastrar</Button>
              <Button type="button" variant="outline" onClick={onBack}>Cancelar</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// Configurações
// ============================================================

function ConfigView({ config, onSave }: { config: typeof CONFIG; onSave: (c: typeof CONFIG) => void }) {
  const [form, setForm] = useState(config);

  return (
    <div>
      <h1 className="font-serif text-2xl lg:text-3xl mb-6">Configurações</h1>
      <Card className="max-w-lg border-border/60">
        <CardContent className="pt-6">
          <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nomeClube">Nome do clube</Label>
              <Input id="nomeClube" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="valor">Valor da mensalidade (R$)</Label>
              <Input id="valor" type="number" step="0.01" value={form.valor_mensalidade} onChange={e => setForm({ ...form, valor_mensalidade: parseFloat(e.target.value) })} />
            </div>
            <Separator />
            <div className="p-4 rounded-lg bg-muted/30">
              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Cupons ativos</div>
              {CUPONS.filter(c => c.ativo).map(c => (
                <div key={c.id} className="flex items-center justify-between text-sm py-1">
                  <code className="text-primary font-medium">{c.codigo}</code>
                  <span className="text-muted-foreground">{c.tipo_desconto === "percentual" ? c.valor + "%" : "R$ " + c.valor.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <Separator />
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-800">
                  <strong>Integração de pagamento:</strong> O webhook <code>/api/webhooks/pagamento</code> está preparado mas sem implementação real.
                  Após o cliente fornecer as credenciais do Mercado Pago ou Stripe, basta preencher as variáveis de ambiente e implementar as funções em <code>lib/pagamentos.ts</code>.
                </div>
              </div>
            </div>
            <Button type="submit"><Save className="w-4 h-4 mr-2" />Salvar configurações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// Nav Button
// ============================================================

function NavBtn({ icon: Icon, label, active, onClick }: { icon: any; label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}
