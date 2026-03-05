"use client";

import { useState, useEffect } from "react";
import { resumeService } from "@/services/apiService";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  FileText, 
  LogOut, 
  Plus, 
  Trash2, 
  Edit3, 
  Clock, 
  Sparkles,
  ChevronRight
} from "lucide-react";

export default function Dashboard() {
  const [resumes, setResumes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const data = await resumeService.list();
        setResumes(data);
      } catch (error) {
        console.error(error);
      }
      setLoading(false);
    };
    fetchResumes();
  }, []);

  const handleCreate = async () => {
    try {
      const newResume = await resumeService.create({ title: "Meu Novo Currículo" });
      router.push(`/editor/${newResume.id}`);
    } catch (error) {
      alert("Erro ao criar currículo");
    }
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Premium Header */}
      <nav className="sticky top-0 z-50 glass border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 group cursor-pointer" onClick={() => router.push("/")}>
              <div className="bg-primary p-2 rounded-lg text-white shadow-lg group-hover:scale-110 transition-transform">
                <FileText size={20} />
              </div>
              <h1 className="text-xl font-black tracking-tighter text-primary">ATS <span className="text-slate-900">CREATOR</span></h1>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Bem-vindo</span>
                <span className="text-sm font-semibold">{user?.name}</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 text-sm text-slate-500 hover:text-red-600 font-bold transition-colors"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Banner Modelos 2026 */}
        <div className="mb-10 relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-accent p-8 text-white shadow-premium">
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
                        <Sparkles size={12} />
                        Novo: Modelos 2026 Atualizados
                    </div>
                    <h2 className="text-3xl font-black tracking-tight">Potencialize sua Carreira</h2>
                    <p className="text-white/80 max-w-md text-sm leading-relaxed">
                        Nossos modelos foram atualizados para vencer os algoritmos ATS mais recentes. Comece agora e destaque-se.
                    </p>
                </div>
                <button
                    onClick={handleCreate}
                    className="flex items-center gap-2 bg-white text-primary px-6 py-3 rounded-xl font-black shadow-xl hover:scale-105 transition-all text-sm group"
                >
                    <Plus size={18} />
                    CRIAR DO ZERO
                    <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
            </div>
            {/* Background Decorations */}
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-accent/20 rounded-full blur-3xl"></div>
        </div>

        <div className="flex justify-between items-end mb-8 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900">Meus Currículos</h2>
            <p className="text-sm text-slate-500">Gerencie seus projetos e exporte para PDF.</p>
          </div>
          <div className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
            {resumes.length} {resumes.length === 1 ? 'currículo' : 'currículos'}
          </div>
        </div>

        {resumes.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border-2 border-dashed border-slate-200 group cursor-pointer hover:border-primary/50 transition-colors" onClick={handleCreate}>
            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <FileText className="text-slate-300 group-hover:text-primary transition-colors" size={32} />
            </div>
            <p className="font-bold text-slate-400 group-hover:text-slate-600">Você ainda não tem nenhum currículo.</p>
            <p className="text-sm text-slate-400 mb-6">Clique no botão acima ou aqui para começar.</p>
            <button className="bg-slate-900 text-white px-6 py-2 rounded-lg text-sm font-bold shadow-lg hover:bg-black transition-all">
                Criar Primeiro Currículo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {resumes.map((resume) => (
              <div key={resume.id} className="group bg-white rounded-2xl shadow-premium shadow-premium-hover border border-slate-100 overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-blue-50 p-3 rounded-xl text-primary">
                        <FileText size={24} />
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={async () => {
                            if (confirm("Deseja realmente excluir este currículo? Esta ação é irreversível.")) {
                              await resumeService.delete(resume.id);
                              setResumes(resumes.filter(r => r.id !== resume.id));
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          title="Excluir"
                        >
                          <Trash2 size={18} />
                        </button>
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-black text-slate-900 truncate mb-1">{resume.title || "Sem título"}</h3>
                  
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-6">
                    <Clock size={12} />
                    <span>{new Date(resume.created_at || resume.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                    <Link
                      href={`/editor/${resume.id}`}
                      className="flex-1 flex items-center justify-center gap-2 bg-slate-100 text-slate-900 py-2 rounded-lg text-sm font-bold hover:bg-primary hover:text-white transition-all"
                    >
                      <Edit3 size={16} />
                      Editar
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Create Card */}
            <button 
                onClick={handleCreate}
                className="flex flex-col items-center justify-center gap-4 group bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 hover:border-primary/40 hover:bg-white transition-all min-h-[220px]"
            >
                <div className="bg-white p-4 rounded-2xl shadow-sm text-slate-300 group-hover:text-primary group-hover:scale-110 transition-transform">
                    <Plus size={32} />
                </div>
                <span className="text-sm font-black text-slate-400 group-hover:text-primary">NOVO CURRÍCULO</span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
