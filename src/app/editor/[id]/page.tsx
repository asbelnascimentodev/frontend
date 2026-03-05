"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { resumeService } from "@/services/apiService";
import { improveSummary, generateExperienceDescription } from "@/ai/resumeGenerator";
import { 
  ChevronLeft, 
  Save, 
  Printer, 
  User, 
  Target, 
  FileText, 
  Briefcase, 
  GraduationCap, 
  Cpu, 
  PlusCircle,
  Plus,
  Trash2,
  Sparkles,
  Award
} from "lucide-react";

export default function EditorPage() {
  const { id } = useParams();
  const router = useRouter();
  const [resume, setResume] = useState<any>(null);
  const [activeSection, setActiveSection] = useState("personal");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const data = await resumeService.get(id as string);
        setResume(data);
      } catch (error) {
        console.error(error);
      }
      setLoading(false);
    };
    fetchResume();
  }, [id]);

  const handleUpdateResume = (field: string, value: any) => {
    setResume((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleUpdateNested = (section: string, field: string, value: any) => {
    setResume((prev: any) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await resumeService.update(id as string, { 
        title: resume.title,
        sections: {
          personalData: resume.personalData,
          objective: resume.objective,
          professionalSummary: resume.professionalSummary,
          experiences: resume.experiences || [],
          education: resume.education || [],
          skills: resume.skills || [],
          additionalInfo: resume.additionalInfo,
        }
      });
      alert("Alterações salvas com sucesso!");
    } catch (error) {
      console.error(error);
      alert("Erro ao salvar");
    }
    setSaving(false);
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );
  
  if (!resume) return <div className="p-10 text-center font-bold text-red-500">Currículo não encontrado</div>;

  const sections = [
    { id: "personal", label: "Dados Pessoais", icon: User },
    { id: "objective", label: "Objetivo", icon: Target },
    { id: "summary", label: "Resumo", icon: FileText },
    { id: "experience", label: "Experiência", icon: Briefcase },
    { id: "education", label: "Formação", icon: GraduationCap },
    { id: "skills", label: "Habilidades", icon: Cpu },
    { id: "additional", label: "Adicionais", icon: Award },
  ];

  return (
    <div className="flex h-screen bg-[#f1f5f9] overflow-hidden no-print">
      {/* Sidebar Navigation */}
      <aside className="w-20 lg:w-64 bg-slate-900 text-slate-400 flex flex-col shadow-2xl z-30 transition-all">
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
            <div className="bg-primary p-2 rounded-lg text-white">
                <FileText size={20} />
            </div>
            <span className="hidden lg:block font-black tracking-tighter text-white">ATS EDITOR</span>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-4">
            <button 
                onClick={() => router.push("/dashboard")}
                className="w-full flex items-center justify-center lg:justify-start gap-3 px-4 py-3 rounded-xl hover:bg-white/5 hover:text-white transition-all text-sm font-bold mb-8"
            >
                <ChevronLeft size={20} />
                <span className="hidden lg:block">Dashboard</span>
            </button>

            {sections.map((s) => (
                <button
                    key={s.id}
                    onClick={() => setActiveSection(s.id)}
                    className={`w-full flex items-center justify-center lg:justify-start gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all group ${
                        activeSection === s.id ? "bg-primary text-white shadow-lg shadow-primary/30" : "hover:bg-white/5 hover:text-white"
                    }`}
                >
                    <s.icon size={20} className={activeSection === s.id ? "" : "group-hover:scale-110 transition-transform"} />
                    <span className="hidden lg:block">{s.label}</span>
                </button>
            ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
            <button 
                onClick={handleSave}
                disabled={saving}
                className="w-full h-11 flex items-center justify-center gap-2 bg-primary text-white rounded-xl font-bold shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            >
                {saving ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : <Save size={18} />}
                <span className="hidden lg:block">{saving ? "Salvando..." : "Salvar"}</span>
            </button>
            <button 
                onClick={() => window.print()}
                className="w-full h-11 flex items-center justify-center gap-2 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-900/20 hover:scale-[1.02] transition-all"
            >
                <Printer size={18} />
                <span className="hidden lg:block">PDF</span>
            </button>
        </div>
      </aside>

      {/* Editor Main Content */}
      <main className="flex-1 overflow-y-auto p-12 bg-white/50 backdrop-blur-sm shadow-inner">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="flex flex-col gap-2 border-b pb-8">
            <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Nome do Projeto</label>
            <input 
              className="text-4xl font-black text-slate-900 border-none focus:outline-none placeholder:text-slate-200"
              placeholder="Ex: Desenvolvedor Senior"
              value={resume.title || ""}
              onChange={(e) => handleUpdateResume("title", e.target.value)}
            />
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              {activeSection === "personal" && (
                <div className="space-y-8">
                  <header>
                    <h3 className="text-2xl font-black text-slate-900">Dados Pessoais</h3>
                    <p className="text-sm text-slate-500">Suas informações de contato fundamentais.</p>
                  </header>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {['name', 'email', 'phone', 'city', 'linkedin', 'portfolio'].map((field) => (
                        <div key={field} className="space-y-2 group">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest group-focus-within:text-primary transition-colors">
                                {field === 'city' ? 'Cidade/UF' : field === 'linkedin' ? 'Link LinkedIn' : field === 'portfolio' ? 'Portfólio / GitHub' : field}
                            </label>
                            <input 
                                className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-semibold focus:border-primary focus:bg-white outline-none transition-all shadow-sm" 
                                placeholder={field.charAt(0).toUpperCase() + field.slice(1)} 
                                value={resume.personalData?.[field] || ""} 
                                onChange={(e) => handleUpdateNested("personalData", field, e.target.value)}
                            />
                        </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSection === "summary" && (
                <div className="space-y-6">
                  <header>
                    <h3 className="text-2xl font-black text-slate-900">Resumo Profissional</h3>
                    <p className="text-sm text-slate-500">Destaque suas maiores conquistas e valor estratégico.</p>
                  </header>
                  <div className="relative group">
                      <textarea 
                        className="w-full h-64 bg-slate-50 border-2 border-slate-100 rounded-2xl p-6 text-sm font-medium leading-relaxed focus:border-primary focus:bg-white outline-none transition-all shadow-sm resize-none" 
                        placeholder="Sou um profissional com X anos de experiência em..."
                        value={resume.professionalSummary?.text || ""}
                        onChange={(e) => handleUpdateNested("professionalSummary", "text", e.target.value)}
                      />
                      <button 
                        onClick={async () => {
                          const improved = await improveSummary(resume.professionalSummary?.text || "");
                          handleUpdateNested("professionalSummary", "text", improved);
                        }}
                        className="absolute bottom-4 right-4 flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg hover:scale-105 transition-all group active:scale-95"
                      >
                        <Sparkles size={14} className="group-hover:rotate-12 transition-transform" />
                        OTIMIZAR COM IA
                      </button>
                  </div>
                </div>
              )}

              {activeSection === "objective" && (
                <div className="space-y-4">
                  <header>
                    <h3 className="text-2xl font-black text-slate-900">Objetivo</h3>
                    <p className="text-sm text-slate-500">Seja direto sobre o cargo ou área que deseja atuar.</p>
                  </header>
                  <textarea 
                    className="w-full h-32 bg-slate-50 border-2 border-slate-100 rounded-2xl p-6 text-sm font-medium focus:border-primary focus:bg-white outline-none transition-all shadow-sm" 
                    placeholder="Buscando novos desafios como Engenheiro de Software..."
                    value={resume.objective?.text || ""}
                    onChange={(e) => handleUpdateNested("objective", "text", e.target.value)}
                  />
                </div>
              )}

              {activeSection === "experience" && (
                <div className="space-y-8">
                  <header className="flex justify-between items-end">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900">Experiências</h3>
                        <p className="text-sm text-slate-500">Sua jornada profissional em ordem cronológica.</p>
                    </div>
                    <button 
                      onClick={() => {
                        const exps = resume.experiences || [];
                        handleUpdateResume("experiences", [{ company: "", role: "", startDate: "", endDate: "", description: "" }, ...exps]);
                      }}
                      className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-black hover:bg-black transition-all"
                    >
                      <PlusCircle size={14} />
                      ADICIONAR
                    </button>
                  </header>

                  <div className="space-y-6">
                      {(resume.experiences || []).map((exp: any, index: number) => (
                        <div key={index} className="group bg-slate-50/50 border-2 border-slate-100 rounded-2xl p-6 space-y-4 relative hover:border-slate-200 transition-colors shadow-sm">
                          <button 
                            onClick={() => {
                                const exps = [...resume.experiences];
                                exps.splice(index, 1);
                                handleUpdateResume("experiences", exps);
                            }}
                            className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Empresa</label>
                                <input className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold shadow-sm outline-none focus:border-primary" value={exp.company} onChange={(e) => {
                                    const exps = [...resume.experiences];
                                    exps[index].company = e.target.value;
                                    handleUpdateResume("experiences", exps);
                                }} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cargo</label>
                                <input className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold shadow-sm outline-none focus:border-primary" value={exp.role} onChange={(e) => {
                                    const exps = [...resume.experiences];
                                    exps[index].role = e.target.value;
                                    handleUpdateResume("experiences", exps);
                                }} />
                            </div>
                          </div>

                          <div className="space-y-2 relative">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Principais Responsabilidades</label>
                            <textarea 
                                className="w-full h-32 bg-white border border-slate-200 rounded-xl p-4 text-sm font-medium leading-relaxed shadow-sm outline-none focus:border-primary resize-none" 
                                value={exp.description} 
                                onChange={(e) => {
                                    const exps = [...resume.experiences];
                                    exps[index].description = e.target.value;
                                    handleUpdateResume("experiences", exps);
                            }} />
                            <button 
                                onClick={async () => {
                                    const improved = await generateExperienceDescription(exp.role, exp.company);
                                    const exps = [...resume.experiences];
                                    exps[index].description = improved;
                                    handleUpdateResume("experiences", exps);
                                }}
                                className="absolute bottom-3 right-3 flex items-center gap-1 bg-indigo-50 text-indigo-600 border border-indigo-100 px-3 py-1.5 rounded-lg text-[10px] font-black hover:bg-indigo-100 transition-all"
                            >
                                <Sparkles size={12} />
                                GERAR COM IA
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {activeSection === "education" && (
                <div className="space-y-8">
                  <header className="flex justify-between items-end">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900">Formação</h3>
                        <p className="text-sm text-slate-500">Onde você construiu sua base de conhecimento.</p>
                    </div>
                    <button 
                      onClick={() => {
                        const edus = resume.education || [];
                        handleUpdateResume("education", [{ institution: "", course: "", degree: "", startDate: "" }, ...edus]);
                      }}
                      className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-black hover:bg-black transition-all"
                    >
                      <Plus size={14} />
                      ADICIONAR
                    </button>
                  </header>

                  <div className="space-y-4">
                      {(resume.education || []).map((edu: any, index: number) => (
                          <div key={index} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4 group">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1 text-xs">
                                    <label className="font-bold text-slate-400 uppercase tracking-widest">Instituição</label>
                                    <input className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-bold focus:border-primary outline-none" value={edu.institution} onChange={(e) => {
                                        const edus = [...resume.education];
                                        edus[index].institution = e.target.value;
                                        handleUpdateResume("education", edus);
                                    }} />
                                </div>
                                <div className="space-y-1 text-xs">
                                    <label className="font-bold text-slate-400 uppercase tracking-widest">Curso</label>
                                    <input className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 font-bold focus:border-primary outline-none" value={edu.course} onChange={(e) => {
                                        const edus = [...resume.education];
                                        edus[index].course = e.target.value;
                                        handleUpdateResume("education", edus);
                                    }} />
                                </div>
                              </div>
                          </div>
                      ))}
                  </div>
                </div>
              )}

              {activeSection === "skills" && (
                <div className="space-y-6">
                  <header>
                    <h3 className="text-2xl font-black text-slate-900">Habilidades</h3>
                    <p className="text-sm text-slate-500">As palavras-chave que os robôs da ATS estão procurando.</p>
                  </header>
                  <div className="flex gap-4">
                      <input 
                        id="new-skill" 
                        className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-primary transition-all" 
                        placeholder="Ex: React, Gestão Ágil, Inglês C1" 
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                const input = e.currentTarget;
                                if (input.value) {
                                    const sks = resume.skills || [];
                                    handleUpdateResume("skills", [...sks, { skill: input.value }]);
                                    input.value = "";
                                }
                            }
                        }}
                      />
                      <button 
                          onClick={() => {
                              const input = document.getElementById('new-skill') as HTMLInputElement;
                              if (input.value) {
                                  const sks = resume.skills || [];
                                  handleUpdateResume("skills", [...sks, { skill: input.value }]);
                                  input.value = "";
                              }
                          }}
                          className="bg-primary text-white font-black px-6 py-3 rounded-xl shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all text-sm"
                      >
                          ADICIONAR
                      </button>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-4">
                      {(resume.skills || []).map((s: any, index: number) => (
                          <div key={index} className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 flex items-center gap-3 animate-in zoom-in duration-300">
                              {s.skill}
                              <button onClick={() => {
                                  const sks = [...resume.skills];
                                  sks.splice(index, 1);
                                  handleUpdateResume("skills", sks);
                              }} className="text-slate-300 hover:text-red-500 transition-colors">
                                <Plus size={16} className="rotate-45" />
                              </button>
                          </div>
                      ))}
                  </div>
                </div>
              )}

              {activeSection === "additional" && (
                <div className="space-y-4">
                  <header>
                    <h3 className="text-2xl font-black text-slate-900">Informações Extras</h3>
                    <p className="text-sm text-slate-500">Certificações, prêmios ou links que reforçam seu perfil.</p>
                  </header>
                  <textarea 
                    className="w-full h-48 bg-slate-50 border-2 border-slate-100 rounded-2xl p-6 text-sm font-medium focus:border-primary focus:bg-white outline-none transition-all shadow-sm" 
                    placeholder="Certificação AWS Architect, Coreano (Nível Básico)..."
                    value={resume.additionalInfo?.text || ""}
                    onChange={(e) => handleUpdateNested("additionalInfo", "text", e.target.value)}
                  />
                </div>
              )}
          </div>
        </div>
      </main>

      {/* Preview Panel */}
      <div className="hidden xl:flex w-[600px] bg-slate-200 p-8 overflow-y-auto flex-col items-center">
        <div id="resume-preview" className="bg-white shadow-2xl w-[210mm] min-h-[297mm] p-16 font-serif text-[#1e293b] leading-tight origin-top scale-[0.6]">
            <header className="text-center mb-10 border-b-2 border-slate-900 pb-8">
                <h1 className="text-4xl font-black uppercase tracking-tight text-slate-900 mb-3 leading-none">
                    {resume.personalData?.name || "SEU NOME COMPLETO"}
                </h1>
                <div className="text-xs font-bold text-slate-600 flex flex-wrap justify-center gap-4">
                    {resume.personalData?.city && <span className="flex items-center gap-1 group"><MapPin size={10} className="text-slate-400 group-hover:text-primary transition-colors" /> {resume.personalData.city}</span>}
                    {resume.personalData?.phone && <span className="flex items-center gap-1 group"><Briefcase size={10} className="text-slate-400" /> {resume.personalData.phone}</span>}
                    {resume.personalData?.email && <span className="flex items-center gap-1 group underline"><Mail size={10} className="text-slate-400" /> {resume.personalData.email}</span>}
                </div>
            </header>

            {resume.objective?.text && (
                <section className="mb-8">
                    <h3 className="text-xs font-black border-b border-slate-200 text-primary uppercase tracking-[0.2em] mb-3 pb-1">Objetivo</h3>
                    <p className="text-[13px] leading-relaxed font-sans">{resume.objective.text}</p>
                </section>
            )}

            {resume.professionalSummary?.text && (
                <section className="mb-8">
                    <h3 className="text-xs font-black border-b border-slate-200 text-primary uppercase tracking-[0.2em] mb-3 pb-1">Perfil Profissional</h3>
                    <p className="text-[13px] text-justify leading-relaxed font-sans text-slate-700">{resume.professionalSummary.text}</p>
                </section>
            )}

            {(resume.experiences || []).length > 0 && (
                <section className="mb-8">
                    <h3 className="text-xs font-black border-b border-slate-200 text-primary uppercase tracking-[0.2em] mb-4 pb-1">Experiência Profissional</h3>
                    <div className="space-y-6">
                        {(resume.experiences as any[]).map((exp, i) => (
                            <div key={i} className="font-sans">
                                <div className="flex justify-between items-baseline mb-1">
                                    <h4 className="text-[14px] font-black uppercase text-slate-900">{exp.role}</h4>
                                    <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded">{exp.startDate} {exp.endDate ? `– ${exp.endDate}` : ''}</span>
                                </div>
                                <div className="text-[12px] font-bold text-primary mb-2">{exp.company}</div>
                                <p className="text-[12px] text-slate-600 leading-relaxed whitespace-pre-wrap">{exp.description}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {resume.education && (resume.education || []).length > 0 && (
                <section className="mb-8">
                    <h3 className="text-xs font-black border-b border-slate-200 text-primary uppercase tracking-[0.2em] mb-3 pb-1">Educação</h3>
                    <div className="space-y-3">
                        {(resume.education as any[]).map((edu, i) => (
                            <div key={i} className="font-sans">
                                <h4 className="text-[13px] font-bold text-slate-900 mb-0.5">{edu.course}</h4>
                                <p className="text-[11px] text-slate-500 font-medium">{edu.institution}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {(resume.skills || []).length > 0 && (
                <section className="mb-8">
                    <h3 className="text-xs font-black border-b border-slate-200 text-primary uppercase tracking-[0.2em] mb-3 pb-1">Expertise & Habilidades</h3>
                    <div className="flex flex-wrap gap-x-5 gap-y-2 font-sans">
                        {resume.skills.map((s: any, i: number) => (
                            <span key={i} className="text-[11px] font-bold text-slate-700">• {s.skill}</span>
                        ))}
                    </div>
                </section>
            )}

            {resume.additionalInfo?.text && (
                <section>
                    <h3 className="text-xs font-black border-b border-slate-200 text-primary uppercase tracking-[0.2em] mb-3 pb-1">Outras Informações</h3>
                    <p className="text-[11px] whitespace-pre-wrap font-sans text-slate-600 leading-relaxed">{resume.additionalInfo.text}</p>
                </section>
            )}
        </div>
      </div>

      <style jsx>{`
        ::-webkit-scrollbar {
            width: 8px;
        }
        ::-webkit-scrollbar-track {
            background: transparent;
        }
        ::-webkit-scrollbar-thumb {
            background: rgba(0,0,0,0.1);
            border-radius: 20px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: rgba(0,0,0,0.2);
        }

        @media print {
            .no-print {
                display: none !important;
            }
            body {
                background: white !important;
                padding: 0 !important;
            }
            #resume-preview, #resume-preview * {
                visibility: visible !important;
            }
            #resume-preview {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                margin: 0;
                padding: 20mm;
                box-shadow: none;
                transform: scale(1);
            }
        }
      `}</style>
    </div>
  );
}

// Icons for preview
const MapPin = ({ size, className }: { size: number, className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
);

const Mail = ({ size, className }: { size: number, className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
);
