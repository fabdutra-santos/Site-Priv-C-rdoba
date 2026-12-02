/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Play,
  Sun,
  X,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  CONTACT_INFO,
  EnvironmentCategory,
  HERO_MEDIA,
  PROJECT_ENVIRONMENTS,
} from './data/projects';
import { ArchVizImage } from './components/ArchVizImage';
import { CleanYouTubePlayer } from './components/CleanYouTubePlayer';

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('prive-cordoba-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [activeCategory, setActiveCategory] =
    useState<EnvironmentCategory>('all');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('prive-cordoba-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage write error
    }
  }, [isDark]);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  // Lightbox state: null = closed; number = active index across ALL_IMAGES; 'film' = presentation video
  const [lightboxMode, setLightboxMode] = useState<'gallery' | 'film' | null>(
    null
  );
  const [lightboxImageIndex, setLightboxImageIndex] = useState<number>(0);
  const [isMediaMaximized, setIsMediaMaximized] = useState<boolean>(false);
  const lightboxModalRef = useRef<HTMLDivElement | null>(null);

  // Contact form state (Nome, E-mail, Assunto, Texto)
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [lastSubmittedSummary, setLastSubmittedSummary] = useState('');
  const [lastSubmittedMailto, setLastSubmittedMailto] = useState('');
  const [emailCopied, setEmailCopied] = useState(false);

  const filterCategories: {
    id: EnvironmentCategory;
    label: string;
    count: string;
  }[] = useMemo(() => {
    const areaComumCount = PROJECT_ENVIRONMENTS.filter(
      (item) => item.category === 'area-comum'
    ).length;
    const aptModeloCount = PROJECT_ENVIRONMENTS.filter(
      (item) => item.category === 'apartamento-modelo'
    ).length;
    const localizacaoCount = PROJECT_ENVIRONMENTS.filter(
      (item) => item.category === 'localizacao'
    ).length;

    return [
      {
        id: 'all',
        label: 'Todos',
        count: String(PROJECT_ENVIRONMENTS.length).padStart(2, '0'),
      },
      {
        id: 'area-comum',
        label: 'Área Comum',
        count: String(areaComumCount).padStart(2, '0'),
      },
      {
        id: 'apartamento-modelo',
        label: 'Apartamento Modelo',
        count: String(aptModeloCount).padStart(2, '0'),
      },
      {
        id: 'localizacao',
        label: 'Localização',
        count: String(localizacaoCount).padStart(2, '0'),
      },
    ];
  }, []);

  const filteredEnvironments = useMemo(() => {
    if (activeCategory === 'all') return PROJECT_ENVIRONMENTS;
    return PROJECT_ENVIRONMENTS.filter(
      (item) => item.category === activeCategory
    );
  }, [activeCategory]);

  // Navbar scroll elevation
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = useCallback(
    (
      e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
      sectionId: string
    ) => {
      e.preventDefault();
      setMobileMenuOpen(false);
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname);
      }
      if (sectionId === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        const navHeight =
          document.getElementById('navbar')?.offsetHeight ?? 72;
        const targetY = Math.max(
          0,
          el.getBoundingClientRect().top + window.scrollY - navHeight + 1
        );
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    []
  );

  // Body scroll lock when Lightbox is open
  useEffect(() => {
    if (lightboxMode !== null) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
      setIsMediaMaximized(false);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, [lightboxMode]);

  const toggleMediaMaximize = useCallback(() => {
    setIsMediaMaximized((prev) => {
      const next = !prev;
      if (next) {
        lightboxModalRef.current?.requestFullscreen?.().catch(() => {});
      } else if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsMediaMaximized(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const openImageInGallery = useCallback((imageId: number) => {
    const targetIndex = PROJECT_ENVIRONMENTS.findIndex(
      (item) => item.id === imageId
    );
    setLightboxImageIndex(targetIndex >= 0 ? targetIndex : 0);
    setLightboxMode('gallery');
  }, []);

  const showNextImage = useCallback(() => {
    setLightboxImageIndex((prev) => (prev + 1) % PROJECT_ENVIRONMENTS.length);
  }, []);

  const showPrevImage = useCallback(() => {
    setLightboxImageIndex(
      (prev) =>
        (prev - 1 + PROJECT_ENVIRONMENTS.length) % PROJECT_ENVIRONMENTS.length
    );
  }, []);

  // Media protection: block context menu on images/videos/gallery, dragstart, and Ctrl/Cmd+S
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.tagName === 'IMG' ||
        target.tagName === 'VIDEO' ||
        target.closest('[data-protect-media="true"]')
      ) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.tagName === 'IMG' ||
        target.tagName === 'VIDEO' ||
        target.closest('[data-protect-media="true"]')
      ) {
        e.preventDefault();
      }
    };

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, []);

  // Keyboard navigation in Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxMode === null) return;
      if (e.key === 'Escape') {
        if (isMediaMaximized) {
          setIsMediaMaximized(false);
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          }
        } else {
          setLightboxMode(null);
        }
      }
      if (lightboxMode === 'gallery') {
        if (e.key === 'ArrowRight') showNextImage();
        if (e.key === 'ArrowLeft') showPrevImage();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxMode, isMediaMaximized, showNextImage, showPrevImage]);

  const copyTextToClipboard = useCallback((text: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback error
      }
      document.body.removeChild(textArea);
    }
  }, []);

  const handleEmailClick = useCallback(() => {
    copyTextToClipboard(CONTACT_INFO.email);
    setEmailCopied(true);
    setTimeout(() => {
      setEmailCopied(false);
    }, 3000);
  }, [copyTextToClipboard]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanSubject =
      formSubject.trim() || 'Interesse no lançamento Privê Córdoba';
    const summaryText = `Olá! Meu nome é ${formName} (${formEmail}). Assunto: ${cleanSubject}. Mensagem: ${formMessage}`;

    const emailSubject = `Privê Córdoba — ${cleanSubject} (${formName})`;
    const emailBody = [
      'Olá equipe Rivas Monteiro Construtora,',
      '',
      'Solicito atendimento e proposta referente ao lançamento Privê Córdoba:',
      '',
      `• Nome: ${formName}`,
      `• E-mail: ${formEmail}`,
      `• Assunto: ${cleanSubject}`,
      `• Mensagem: ${formMessage}`,
    ].join('\n');

    const mailtoHref = `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(
      emailSubject
    )}&body=${encodeURIComponent(emailBody)}`;

    fetch(`https://formsubmit.co/ajax/${CONTACT_INFO.email}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: emailSubject,
        Nome: formName,
        Email: formEmail,
        Assunto: cleanSubject,
        Mensagem: formMessage,
      }),
    }).catch(() => {});

    const mailLink = document.createElement('a');
    mailLink.href = mailtoHref;
    document.body.appendChild(mailLink);
    mailLink.click();
    document.body.removeChild(mailLink);

    setLastSubmittedSummary(summaryText);
    setLastSubmittedMailto(mailtoHref);
    setFormSubmitted(true);
    setFormName('');
    setFormEmail('');
    setFormSubject('');
    setFormMessage('');
  };

  const activeLightboxEnvironment =
    PROJECT_ENVIRONMENTS[lightboxImageIndex] || PROJECT_ENVIRONMENTS[0];

  return (
    <div className="min-h-screen bg-brand-canvas dark:bg-[#05091F] text-brand-navy dark:text-[#F1F5F9] font-body antialiased transition-colors duration-200 selection:bg-brand-navy selection:text-white dark:selection:bg-[#23379E] dark:selection:text-white">
      {/* ================= MENU SUPERIOR ================= */}
      <header
        id="navbar"
        className={`fixed top-0 left-0 right-0 w-full h-16 md:h-[72px] flex items-center z-40 transition-colors duration-200 bg-white dark:bg-[#070D33] border-b border-brand-border dark:border-white/15 ${
          isScrolled ? 'shadow-sm' : ''
        }`}
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 flex items-center justify-between gap-8">
          {/* Esquerda: Logo Rivas Monteiro Construtora */}
          <a
            href="#hero"
            onClick={(e) => scrollToSection(e, 'hero')}
            className="inline-flex items-center shrink-0 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy dark:focus-visible:ring-white rounded-md bg-white px-2.5 py-1"
            aria-label="Rivas Monteiro Construtora — Ir para o início"
          >
            <img
              src={BRAND_ASSETS.rivasMonteiroLogo}
              alt="Rivas Monteiro Construtora"
              className="h-9 md:h-10 w-auto object-contain"
            />
          </a>

          {/* Direita: Links de navegação (Projeto, Contato) + Botão Dark (somente ícone) */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-8 font-display font-medium text-[13px] uppercase tracking-[0.16em] text-brand-charcoal dark:text-[#E2E8F0] ml-auto"
          >
            <a
              href="#projeto"
              onClick={(e) => scrollToSection(e, 'projeto')}
              className="py-1 hover:text-brand-navy dark:hover:text-white border-b-2 border-transparent hover:border-brand-navy dark:hover:border-white transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Projeto
            </a>
            <a
              href="#contato"
              onClick={(e) => scrollToSection(e, 'contato')}
              className="py-1 hover:text-brand-navy dark:hover:text-white border-b-2 border-transparent hover:border-brand-navy dark:hover:border-white transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Contato
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-brand-border dark:border-white/25 bg-brand-surface/70 dark:bg-white/10 hover:bg-brand-navy hover:text-white dark:hover:bg-white dark:hover:text-brand-navy text-brand-navy dark:text-white transition-colors duration-150 shrink-0 cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </nav>

          {/* Controle Mobile */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-brand-border dark:border-white/25 bg-brand-surface/70 dark:bg-white/10 text-brand-navy dark:text-white cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="text-brand-navy dark:text-white p-2 rounded-lg hover:bg-brand-surface dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy dark:focus-visible:ring-white cursor-pointer"
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed top-16 left-0 right-0 bg-white dark:bg-[#070D33] border-t border-b border-brand-border dark:border-white/15 px-4 py-5 shadow-md">
            <div className="flex flex-col gap-4 font-display font-medium uppercase text-[12px] tracking-[0.14em] text-brand-charcoal dark:text-[#E2E8F0]">
              <a
                href="#projeto"
                onClick={(e) => scrollToSection(e, 'projeto')}
                className="py-1.5 hover:text-brand-navy dark:hover:text-white transition-colors"
              >
                Projeto
              </a>
              <a
                href="#contato"
                onClick={(e) => scrollToSection(e, 'contato')}
                className="py-1.5 hover:text-brand-navy dark:hover:text-white transition-colors"
              >
                Contato
              </a>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* ================= SEÇÃO 1: HEAD (APENAS VÍDEO) ================= */}
        <section
          id="hero"
          data-protect-media="true"
          onContextMenu={(e) => e.preventDefault()}
          className="relative h-screen min-h-[680px] w-full overflow-hidden bg-brand-charcoal select-none"
        >
          {/* Vídeo fullscreen em loop contínuo com fade azulado no tom da marca */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            <video
              src={HERO_MEDIA.video}
              poster={HERO_MEDIA.poster}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              draggable={false}
              controlsList="nodownload noplaybackrate noremoteplayback"
              disablePictureInPicture
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
              className="w-full h-full object-cover brightness-[0.9] saturate-[0.9] pointer-events-none select-none"
            />
            <div className="absolute inset-0 vignette-overlay" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-deep/80 via-brand-navy/22 to-brand-navy-deep/14" />
          </div>

          {/* Conteúdo Inferior do Head: texto descido à esquerda e botões à direita */}
          <div className="absolute bottom-5 md:bottom-7 left-0 right-0 z-10 w-full max-w-[1440px] mx-auto px-4 md:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-10">
            <div className="max-w-2xl text-left flex flex-col items-start">
              <p className="font-display font-medium uppercase text-[11px] tracking-[0.14em] text-[#E2E4E9] mb-2.5 border-b border-white/25 pb-1.5">
                Privê Córdoba · Pau Amarelo · Paulista-PE
              </p>

              <h1
                className="font-display font-semibold text-[clamp(2rem,3.9vw,3.35rem)] leading-[1.14] text-white mb-3 tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                O{' '}
                <span className="inline-block bg-white/95 text-brand-navy px-2.5 py-0.5 rounded-md">
                  endereço certo
                </span>{' '}
                para viver com conforto, privacidade e alto padrão em Pau Amarelo.
              </h1>

              <p className="font-body font-normal text-[14px] md:text-[15px] leading-[1.6] text-[#E5E7EB] max-w-xl">
                Localizado na Rua Estados Unidos, nº 11, o Privê Córdoba reúne
                apartamentos planejados de{' '}
                <span className="whitespace-nowrap">52,11&nbsp;m²</span>, quintal
                privativo, espaço gourmet coletivo e a qualidade construtiva da
                Rivas Monteiro Construtora.
              </p>
            </div>

            <div className="flex flex-wrap lg:flex-nowrap items-center gap-3.5 shrink-0 lg:justify-end self-start lg:self-end">
              <a
                href="#projeto"
                onClick={(e) => scrollToSection(e, 'projeto')}
                className="px-6 py-3 bg-white hover:bg-[#EEF1F8] text-brand-navy font-display font-semibold text-[13px] tracking-[0.04em] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 inline-flex items-center gap-2"
              >
                <span>Conhecer o Projeto</span>
                <span aria-hidden="true">→</span>
              </a>
              <a
                href="#contato"
                onClick={(e) => scrollToSection(e, 'contato')}
                className="px-5 py-3 border border-white/45 bg-black/20 hover:bg-white/10 hover:border-white text-white font-display font-medium text-[13px] tracking-[0.04em] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Solicitar Tabela de Lançamento
              </a>
            </div>
          </div>
        </section>

        {/* ================= SEÇÃO 2: PROJETO ================= */}
        <section
          id="projeto"
          className="scroll-mt-[63px] md:scroll-mt-[71px] pt-7 md:pt-8 pb-16 md:pb-20 bg-brand-surface dark:bg-[#090F2E] border-t border-brand-border dark:border-white/10 transition-colors duration-200"
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8">
            {/* Cabeçalho da Seção */}
            <div className="border-b border-brand-border dark:border-white/15 pb-4 mb-8">
              <h2 className="font-display font-semibold uppercase text-[12px] md:text-[13px] tracking-[0.18em] text-brand-charcoal dark:text-[#CBD5E1]">
                01. O Projeto
              </h2>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-6">
              <h3
                className="font-display font-semibold text-2xl sm:text-3xl md:text-4xl text-brand-navy dark:text-white leading-[1.2] max-w-2xl tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Cada{' '}
                <span className="inline-block bg-brand-navy dark:bg-[#1B2B7E] text-white px-2.5 py-0.5 rounded-md">
                  ambiente planejado
                </span>{' '}
                para unir praticidade, lazer e bem-estar.
              </h3>

              <p className="font-body font-normal text-[15px] leading-[1.65] text-brand-muted dark:text-[#CBD5E1] max-w-md lg:text-right">
                Navegue pelos ambientes da área comum, do apartamento modelo e
                pela localização. Clique em qualquer imagem para abrir a galeria
                completa.
              </p>
            </div>

            {/* Filtros por Ambientes + Botão Filme */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
              <div
                className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-white dark:bg-[#0D1642] border border-brand-border dark:border-white/15 rounded-lg self-start"
                role="tablist"
                aria-label="Filtrar ambientes do Privê Córdoba"
              >
                {filterCategories.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-3.5 py-2 font-display text-[12px] tracking-[0.04em] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer inline-flex items-baseline gap-1.5 ${
                        isActive
                          ? 'bg-brand-navy dark:bg-[#1E328E] text-white font-semibold'
                          : 'text-brand-charcoal dark:text-[#CBD5E1] hover:text-brand-navy dark:hover:text-white hover:bg-brand-surface dark:hover:bg-white/10 font-medium'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span
                        className={`text-[11px] tabular-nums ${
                          isActive
                            ? 'text-white/75'
                            : 'text-brand-muted dark:text-[#94A3B8]'
                        }`}
                      >
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setLightboxMode('film')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-brand-navy/25 dark:border-white/25 bg-white dark:bg-[#0D1642] hover:bg-brand-navy dark:hover:bg-white hover:text-white dark:hover:text-brand-navy text-brand-navy dark:text-white font-display font-medium text-[12px] tracking-[0.05em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Assistir Filme do Empreendimento</span>
              </button>
            </div>

            {/* Grade de Miniaturas Quadradas (cada imagem com thumb própria) */}
            <div
              data-protect-media="true"
              onContextMenu={(e) => e.preventDefault()}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 select-none"
            >
              {filteredEnvironments.map((env) => (
                <button
                  key={env.id}
                  type="button"
                  onClick={() => openImageInGallery(env.id)}
                  aria-label={`Ampliar ${env.title} (${env.categoryLabel})`}
                  className="group relative aspect-square w-full overflow-hidden rounded-xl bg-white dark:bg-[#0D1642] border border-brand-border dark:border-white/15 hover:border-brand-navy/60 dark:hover:border-white/40 transition-colors duration-200 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy dark:focus-visible:ring-white"
                >
                  <ArchVizImage
                    src={env.src}
                    alt={`${env.title} — Privê Córdoba`}
                    fallbackTitle={env.title}
                    fallbackSubtitle={env.categoryLabel}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                  />

                  {/* Scrim legível com título do ambiente e categoria */}
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-deep/85 via-brand-navy-deep/20 to-transparent opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-4">
                    <span className="font-body text-[11px] uppercase tracking-[0.08em] text-[#CBD5E1]">
                      {env.categoryLabel}
                    </span>
                    <span className="font-display font-semibold text-[14px] md:text-[15px] text-white leading-snug mt-0.5">
                      {env.title}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ================= SEÇÃO 3: CONTATO ================= */}
        <section
          id="contato"
          className="scroll-mt-[63px] md:scroll-mt-[71px] pt-7 md:pt-8 pb-0 min-h-[calc(100vh-63px)] md:min-h-[calc(100vh-71px)] flex flex-col justify-between bg-white dark:bg-[#05091F] border-t border-brand-border dark:border-white/15 transition-colors duration-200"
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8">
            {/* Cabeçalho da Seção */}
            <div className="border-b border-brand-border dark:border-white/15 pb-3 mb-7 md:mb-8">
              <h2 className="font-display font-semibold uppercase text-[12px] md:text-[13px] tracking-[0.18em] text-brand-charcoal dark:text-[#CBD5E1]">
                02. Contato
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Coluna Esquerda: Copy Persuasiva + Informações */}
              <div className="lg:col-span-5 space-y-4">
                <h3
                  className="font-display font-semibold text-2xl sm:text-3xl md:text-[34px] text-brand-navy dark:text-white leading-[1.22] tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Garanta sua unidade no{' '}
                  <span className="inline-block bg-brand-navy dark:bg-[#1B2B7E] text-white px-2.5 py-0.5 rounded-md">
                    Privê Córdoba
                  </span>{' '}
                  em condições de lançamento.
                </h3>

                <p className="font-body font-normal text-[14px] md:text-[15px] leading-[1.65] text-brand-charcoal dark:text-[#CBD5E1]">
                  Um empreendimento exclusivo em Pau Amarelo com unidades
                  limitadas, planta inteligente de{' '}
                  <span className="whitespace-nowrap">52,11&nbsp;m²</span> e
                  acabamento pensado para valorizar seu patrimônio. Fale com a
                  equipe da Rivas Monteiro Construtora para receber a tabela de
                  valores, simular condições e agendar sua visita.
                </p>

                <div className="pt-1 divide-y divide-brand-border dark:divide-white/15 border-y border-brand-border dark:border-white/15 font-body text-[13px] text-brand-charcoal dark:text-[#E2E8F0]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-1 sm:gap-4">
                    <span className="font-display font-semibold uppercase text-[11px] tracking-[0.12em] text-brand-muted dark:text-[#94A3B8] shrink-0">
                      E-mail
                    </span>
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      onClick={handleEmailClick}
                      title="Clique para copiar o e-mail e abrir seu aplicativo de mensagens"
                      className="text-brand-navy dark:text-white hover:text-brand-navy-hover dark:hover:text-[#CBD5E1] font-medium transition-colors inline-flex items-center gap-2 break-all sm:text-right"
                    >
                      <span>{CONTACT_INFO.email}</span>
                      {emailCopied && (
                        <span className="text-[11px] font-display font-semibold text-brand-navy dark:text-white uppercase tracking-wider">
                          ✓ copiado
                        </span>
                      )}
                    </a>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-1 sm:gap-4">
                    <span className="font-display font-semibold uppercase text-[11px] tracking-[0.12em] text-brand-muted dark:text-[#94A3B8] shrink-0">
                      WhatsApp
                    </span>
                    <a
                      href={CONTACT_INFO.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-navy dark:text-white hover:text-brand-navy-hover dark:hover:text-[#CBD5E1] font-medium transition-colors tabular-nums"
                    >
                      {CONTACT_INFO.whatsappDisplay}
                    </a>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-1 sm:gap-4">
                    <span className="font-display font-semibold uppercase text-[11px] tracking-[0.12em] text-brand-muted dark:text-[#94A3B8] shrink-0">
                      Localização
                    </span>
                    <span className="text-brand-charcoal dark:text-[#E2E8F0] font-medium sm:text-right">
                      {CONTACT_INFO.address}
                    </span>
                  </div>
                </div>
              </div>

              {/* Coluna Direita: Formulário (Nome, E-mail, Assunto, Texto, Solicitar Proposta) */}
              <div className="lg:col-span-7 bg-brand-surface dark:bg-[#0B1238] p-5 sm:p-7 rounded-2xl border border-brand-border dark:border-white/15">
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="name-input"
                        className="block font-display font-semibold uppercase text-[11px] tracking-[0.1em] text-brand-charcoal dark:text-[#E2E8F0] mb-1.5"
                      >
                        Nome *
                      </label>
                      <input
                        id="name-input"
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="w-full bg-white dark:bg-[#070D29] border border-brand-border dark:border-white/20 rounded-lg px-3.5 py-2 text-[14px] text-brand-navy dark:text-white placeholder:text-brand-muted/60 dark:placeholder:text-[#94A3B8]/60 focus:outline-none focus:border-brand-navy dark:focus:border-white/60 transition-colors"
                        placeholder="Seu nome completo"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email-input"
                        className="block font-display font-semibold uppercase text-[11px] tracking-[0.1em] text-brand-charcoal dark:text-[#E2E8F0] mb-1.5"
                      >
                        E-mail *
                      </label>
                      <input
                        id="email-input"
                        type="email"
                        required
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        className="w-full bg-white dark:bg-[#070D29] border border-brand-border dark:border-white/20 rounded-lg px-3.5 py-2 text-[14px] text-brand-navy dark:text-white placeholder:text-brand-muted/60 dark:placeholder:text-[#94A3B8]/60 focus:outline-none focus:border-brand-navy dark:focus:border-white/60 transition-colors"
                        placeholder="voce@email.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="subject-input"
                      className="block font-display font-semibold uppercase text-[11px] tracking-[0.1em] text-brand-charcoal dark:text-[#E2E8F0] mb-1.5"
                    >
                      Assunto
                    </label>
                    <input
                      id="subject-input"
                      type="text"
                      value={formSubject}
                      onChange={(e) => setFormSubject(e.target.value)}
                      className="w-full bg-white dark:bg-[#070D29] border border-brand-border dark:border-white/20 rounded-lg px-3.5 py-2 text-[14px] text-brand-navy dark:text-white placeholder:text-brand-muted/60 dark:placeholder:text-[#94A3B8]/60 focus:outline-none focus:border-brand-navy dark:focus:border-white/60 transition-colors"
                      placeholder="Ex: Tabela de valores, Agendar visita, Planta do apartamento..."
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="message-textarea"
                      className="block font-display font-semibold uppercase text-[11px] tracking-[0.1em] text-brand-charcoal dark:text-[#E2E8F0] mb-1.5"
                    >
                      Texto *
                    </label>
                    <textarea
                      id="message-textarea"
                      rows={3}
                      required
                      value={formMessage}
                      onChange={(e) => setFormMessage(e.target.value)}
                      className="w-full bg-white dark:bg-[#070D29] border border-brand-border dark:border-white/20 rounded-lg px-3.5 py-2 text-[14px] text-brand-navy dark:text-white placeholder:text-brand-muted/60 dark:placeholder:text-[#94A3B8]/60 focus:outline-none focus:border-brand-navy dark:focus:border-white/60 transition-colors resize-none"
                      placeholder="Escreva sua mensagem ou informe o melhor horário para entrarmos em contato..."
                    />
                  </div>

                  {formSubmitted && (
                    <div className="p-4 rounded-lg bg-[#EEF1F8] dark:bg-[#15226D]/60 border border-brand-navy/30 dark:border-white/25 text-brand-navy dark:text-white text-xs space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">
                          ✓ Solicitação preparada para {CONTACT_INFO.email}.
                        </span>
                        <button
                          type="button"
                          onClick={() => setFormSubmitted(false)}
                          className="text-brand-charcoal dark:text-[#CBD5E1] hover:text-brand-navy dark:hover:text-white text-[11px] uppercase tracking-wider font-semibold cursor-pointer"
                        >
                          Fechar
                        </button>
                      </div>
                      {lastSubmittedSummary && (
                        <div className="pt-2 border-t border-brand-navy/15 dark:border-white/20 flex flex-wrap items-center justify-between gap-3">
                          {lastSubmittedMailto && (
                            <a
                              href={lastSubmittedMailto}
                              className="underline font-semibold text-brand-navy dark:text-white hover:text-brand-navy-hover dark:hover:text-[#E2E8F0]"
                            >
                              Abrir no aplicativo de e-mail ↗
                            </a>
                          )}
                          <a
                            href={`https://wa.me/${
                              CONTACT_INFO.whatsappNumber
                            }?text=${encodeURIComponent(lastSubmittedSummary)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline font-semibold text-brand-navy dark:text-white hover:text-brand-navy-hover dark:hover:text-[#E2E8F0]"
                          >
                            Enviar também pelo WhatsApp ↗
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
                    <button
                      type="submit"
                      className="px-7 py-3 bg-brand-navy dark:bg-white hover:bg-brand-navy-hover dark:hover:bg-[#E2E8F0] text-white dark:text-brand-navy font-display font-semibold text-[13px] tracking-[0.04em] rounded-lg transition-colors duration-150 cursor-pointer inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0"
                    >
                      <span>Solicitar Proposta</span>
                      <span aria-hidden="true" className="text-base leading-none">
                        →
                      </span>
                    </button>

                    <p className="font-body text-[13px] leading-[1.5] text-brand-muted dark:text-[#CBD5E1]">
                      Retornaremos por e-mail. Você também pode seguir o
                      atendimento pelo WhatsApp.
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* ================= RODAPÉ INFERIOR (DENTRO DA SEÇÃO CONTATO) ================= */}
          <footer className="mt-8 md:mt-10 py-5 md:py-6 bg-brand-navy-deep dark:bg-[#030616] text-white border-t border-brand-navy dark:border-white/15">
            <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8">
              {/* 3 Logomarcas: Construção (Esquerda) · Projeto (Centro) · Produção (Direita) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center pb-4 border-b border-white/15">
                {/* Esquerda: Construção centralizado com a marca Rivas Monteiro Construtora */}
                <div className="flex justify-center md:justify-start">
                  <div className="inline-flex flex-col items-center gap-1.5">
                    <span className="font-display text-[10px] uppercase tracking-[0.14em] text-[#CBD5E1] text-center">
                      Construção:
                    </span>
                    <a
                      href="https://www.instagram.com/rivasmonteiroconstrutora/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Rivas Monteiro Construtora — Acessar Instagram"
                      title="Instagram @rivasmonteiroconstrutora"
                      className="bg-white px-3.5 py-1.5 rounded-lg inline-flex items-center hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <img
                        src={BRAND_ASSETS.rivasMonteiroLogo}
                        alt="Rivas Monteiro Construtora"
                        draggable={false}
                        className="h-8 md:h-9 w-auto object-contain pointer-events-none select-none"
                      />
                    </a>
                  </div>
                </div>

                {/* Centro: Projeto centralizado com a marca Ana Rivas Arquitetura */}
                <div className="flex justify-center">
                  <div className="inline-flex flex-col items-center gap-1.5">
                    <span className="font-display text-[10px] uppercase tracking-[0.14em] text-[#CBD5E1] text-center">
                      Projeto:
                    </span>
                    <a
                      href="https://www.instagram.com/anarivasarq/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Ana Rivas Arquitetura — Acessar Instagram"
                      title="Instagram @anarivasarq"
                      className="inline-flex items-center gap-2.5 rounded-lg hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <div className="bg-white px-2.5 py-1.5 rounded-lg inline-flex items-center justify-center shrink-0">
                        <img
                          src={BRAND_ASSETS.anasRivasMark}
                          alt="Ana Rivas Arquitetura"
                          draggable={false}
                          className="h-8 md:h-9 w-auto object-contain pointer-events-none select-none"
                        />
                      </div>
                      <div className="flex flex-col text-left leading-tight">
                        <span className="font-display font-normal text-[15px] text-white tracking-tight">
                          Ana Rivas
                        </span>
                        <span className="font-display font-light text-[13px] text-[#E2E8F0] tracking-tight">
                          Arquitetura
                        </span>
                      </div>
                    </a>
                  </div>
                </div>

                {/* Direita: Produção centralizado com a marca Paralelo + Link para paralelo3d.com */}
                <div className="flex justify-center md:justify-end">
                  <div className="inline-flex flex-col items-center gap-1.5">
                    <span className="font-display text-[10px] uppercase tracking-[0.14em] text-[#CBD5E1] text-center">
                      Produção:
                    </span>
                    <a
                      href="https://paralelo3d.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Paralelo Arquitetura Digital — Acessar paralelo3d.com"
                      title="paralelo3d.com"
                      className="bg-white px-3.5 py-1.5 rounded-lg inline-flex items-center hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <img
                        src={BRAND_ASSETS.paraleloLogo}
                        alt="Paralelo Arquitetura Digital"
                        className="h-8 md:h-9 w-auto object-contain"
                      />
                    </a>
                  </div>
                </div>
              </div>

              {/* Linha inferior: Endereço/Direitos + Botão Topo com seta para cima */}
              <div className="pt-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12px] text-[#CBD5E1]">
                <p>
                  &copy; 2026 Privê Córdoba · Rivas Monteiro Construtora ·{' '}
                  {CONTACT_INFO.address}
                </p>

                <button
                  type="button"
                  onClick={(e) => scrollToSection(e, 'hero')}
                  aria-label="Voltar ao topo do site"
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-white/25 hover:bg-white hover:text-brand-navy text-white font-display font-medium text-[11px] uppercase tracking-[0.12em] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Topo</span>
                  <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </footer>
        </section>
      </main>

      {/* ================= GALERIA LIGHTBOX ================= */}
      {lightboxMode !== null && (
        <div
          id="lightbox-modal"
          ref={lightboxModalRef}
          data-protect-media="true"
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              if (isMediaMaximized) {
                toggleMediaMaximize();
              } else {
                setLightboxMode(null);
              }
            }
          }}
          className={`fixed inset-0 z-50 bg-brand-navy-deep/95 backdrop-blur-xl flex flex-col justify-between transition-opacity duration-200 select-none ${
            isMediaMaximized ? 'p-0' : 'p-4 md:p-6'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={
            lightboxMode === 'film'
              ? 'Filme de Apresentação — Privê Córdoba'
              : activeLightboxEnvironment.title
          }
        >
          {/* Barra superior da galeria: Título + Contador + Botão Fechar */}
          <div
            className={`items-center justify-between border-b border-white/15 pb-4 w-full max-w-[1440px] mx-auto gap-4 ${
              isMediaMaximized ? 'hidden' : 'flex'
            }`}
          >
            <div>
              <span className="block font-body uppercase text-[11px] tracking-[0.1em] text-[#CBD5E1]">
                {lightboxMode === 'film'
                  ? 'Privê Córdoba · Apresentação'
                  : activeLightboxEnvironment.categoryLabel}
              </span>
              <h3 className="font-display font-semibold text-[16px] md:text-[20px] text-white">
                {lightboxMode === 'film'
                  ? 'Filme de Lançamento — Privê Córdoba'
                  : activeLightboxEnvironment.title}
              </h3>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              {lightboxMode === 'gallery' ? (
                <span className="font-display text-[12px] text-[#E2E8F0] tabular-nums whitespace-nowrap">
                  {lightboxImageIndex + 1} / {PROJECT_ENVIRONMENTS.length}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setLightboxImageIndex(0);
                    setLightboxMode('gallery');
                  }}
                  className="px-3.5 py-1.5 rounded-lg border border-white/25 hover:bg-white hover:text-brand-navy text-white font-display text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Ver Fotos
                </button>
              )}

              <button
                type="button"
                onClick={() => setLightboxMode(null)}
                className="w-10 h-10 rounded-full border border-white/25 hover:bg-white hover:text-brand-navy text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                aria-label="Fechar galeria"
                title="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Área central: Imagem ou Vídeo com botões Voltar e Avançar */}
          <div
            className={`relative flex-1 flex flex-col items-center justify-center overflow-hidden ${
              isMediaMaximized ? 'my-0 gap-0' : 'my-3 gap-4'
            }`}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                if (isMediaMaximized) {
                  toggleMediaMaximize();
                } else {
                  setLightboxMode(null);
                }
              }
            }}
          >
            {lightboxMode === 'gallery' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrevImage();
                }}
                className="absolute left-1 sm:left-3 md:left-6 z-20 w-11 h-11 rounded-full bg-brand-navy/85 hover:bg-white text-white hover:text-brand-navy border border-white/25 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
                aria-label="Voltar para imagem anterior"
                title="Voltar"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <div
              className={`relative w-full max-w-full flex items-center justify-center ${
                isMediaMaximized
                  ? 'h-screen max-h-screen'
                  : 'flex-1 min-h-0 max-h-[54vh] sm:max-h-[62vh] md:max-h-[66vh]'
              }`}
            >
              {lightboxMode === 'film' ? (
                <CleanYouTubePlayer
                  src={HERO_MEDIA.film}
                  isMaximized={isMediaMaximized}
                  onToggleMaximize={toggleMediaMaximize}
                />
              ) : (
                <div
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    toggleMediaMaximize();
                  }}
                  className={`relative inline-flex items-center justify-center ${
                    isMediaMaximized
                      ? 'w-screen h-screen'
                      : 'max-h-full max-w-full'
                  }`}
                >
                  <ArchVizImage
                    key={activeLightboxEnvironment.id}
                    src={activeLightboxEnvironment.src}
                    alt={`${activeLightboxEnvironment.title} — Privê Córdoba`}
                    fallbackTitle={activeLightboxEnvironment.title}
                    fallbackSubtitle={activeLightboxEnvironment.categoryLabel}
                    className={`w-auto max-w-full object-contain shadow-2xl transition-all duration-200 ${
                      isMediaMaximized
                        ? 'h-screen max-h-screen rounded-none'
                        : 'max-h-[50vh] sm:max-h-[58vh] md:h-[64vh] md:max-h-[64vh] rounded-lg'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMediaMaximize();
                    }}
                    title={
                      isMediaMaximized ? 'Restaurar tamanho' : 'Maximizar imagem'
                    }
                    aria-label={
                      isMediaMaximized ? 'Restaurar tamanho' : 'Maximizar imagem'
                    }
                    className="absolute bottom-3 right-3 z-30 w-9 h-9 rounded-lg bg-brand-navy-deep/85 hover:bg-white text-white hover:text-brand-navy border border-white/25 flex items-center justify-center backdrop-blur-md shadow-lg transition-colors cursor-pointer"
                  >
                    {isMediaMaximized ? (
                      <Minimize2 className="w-4 h-4" />
                    ) : (
                      <Maximize2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              )}
            </div>

            {lightboxMode === 'gallery' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNextImage();
                }}
                className="absolute right-1 sm:right-3 md:right-6 z-20 w-11 h-11 rounded-full bg-brand-navy/85 hover:bg-white text-white hover:text-brand-navy border border-white/25 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
                aria-label="Avançar para próxima imagem"
                title="Avançar"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            {/* Miniaturas inferiores para navegação rápida entre todas as imagens */}
            {lightboxMode === 'gallery' && (
              <div
                className={`shrink-0 items-center gap-2 z-20 max-w-full overflow-x-auto no-scrollbar px-4 py-1.5 scroll-smooth ${
                  isMediaMaximized ? 'hidden' : 'flex'
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {PROJECT_ENVIRONMENTS.map((env, idx) => {
                  const isSelected = idx === lightboxImageIndex;
                  return (
                    <button
                      key={env.id}
                      ref={(el) => {
                        if (isSelected && el) {
                          el.scrollIntoView({
                            behavior: 'smooth',
                            block: 'nearest',
                            inline: 'center',
                          });
                        }
                      }}
                      type="button"
                      onClick={() => setLightboxImageIndex(idx)}
                      aria-label={`Ver imagem ${idx + 1}: ${env.title}`}
                      className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-md overflow-hidden border transition-all cursor-pointer shrink-0 ${
                        isSelected
                          ? 'border-white opacity-100 scale-105'
                          : 'border-white/20 opacity-50 hover:opacity-85'
                      }`}
                    >
                      <img
                        src={env.src}
                        alt={env.title}
                        draggable={false}
                        onContextMenu={(e) => e.preventDefault()}
                        onDragStart={(e) => e.preventDefault()}
                        className="w-full h-full object-cover pointer-events-none select-none"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Barra inferior da galeria: Descrição + Botões Voltar/Avançar/Fechar visíveis */}
          <div
            className={`w-full max-w-[1440px] mx-auto border-t border-white/15 pt-4 flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
              isMediaMaximized ? 'hidden' : 'flex'
            }`}
          >
            <p className="font-body text-[13px] text-[#CBD5E1]">
              {lightboxMode === 'film'
                ? 'Apresentação completa dos ambientes internos e área comum do Privê Córdoba.'
                : activeLightboxEnvironment.subtitle}
            </p>

            <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
              {lightboxMode === 'gallery' && (
                <>
                  <button
                    type="button"
                    onClick={showPrevImage}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/25 hover:bg-white hover:text-brand-navy text-white font-display font-medium text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Voltar</span>
                  </button>
                  <button
                    type="button"
                    onClick={showNextImage}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/25 hover:bg-white hover:text-brand-navy text-white font-display font-medium text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer"
                  >
                    <span>Avançar</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setLightboxMode(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-brand-navy hover:bg-[#EEF1F8] font-display font-semibold text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Fechar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
