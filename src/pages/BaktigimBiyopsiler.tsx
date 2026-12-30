import React from 'react';
import { PageContainer } from '../components/PageContainer';
import { GraduationCap, Award, BookOpen, Microscope, Users, Target, Stethoscope, Brain, Heart, ArrowRight } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { GUIDE_SECTIONS, findGuideSection, guideUrl } from '../data/pathologyGuide';
import { PathologyGuideDetail } from './PathologyGuideDetail';

export function BaktigimBiyopsiler() {
  const section = findGuideSection(window.location.pathname);
  if (section) return <PathologyGuideDetail key={section.id} section={section} />;
  return (
    <PageContainer>
      <div className="bg-[#11528f] text-white p-12 mb-8">
        <h1 className="text-white mb-4">Baktığım Biyopsiler</h1>
        <p className="text-white/90">
          Süleyman Demirel Üniversitesi Tıp Fakültesi Tıbbi Patoloji Anabilim Dalında görev yapıyorum
        </p>
      </div>

      {/* Profil Bölümü */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-8">
          <ImageWithFallback
            src="/img/metinciris-portre-2026-v3-kare.avif"
            alt="Prof. Dr. Metin Çiriş"
            className="w-full max-w-sm aspect-square object-cover rounded-lg mb-6"
          />
          <h2 className="mb-2">Prof. Dr. Metin Çiriş</h2>
          <p className="text-muted-foreground mb-4">
            Süleyman Demirel Üniversitesi<br />
            Tıp Fakültesi Tıbbi Patoloji Anabilim Dalı<br />
            Öğretim Üyesi<br />
            Merkez / Isparta
          </p>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-[#00A6D6] w-12 h-12 flex items-center justify-center text-white">
                <Microscope size={24} />
              </div>
              <h2>İlgi Alanlarım</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-[#F5F5F5]">
                <span className="text-[#00A6D6]">•</span>
                <a href={guideUrl('endokrin')} className="text-[#11528f] hover:underline">Tiroid ve paratiroid</a>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white">
                <span className="text-[#27AE60]">•</span>
                <a href={guideUrl('bas-boyun')} className="text-[#11528f] hover:underline">Baş-boyun patolojisi</a>
              </div>
              <div className="flex items-start gap-3 p-3 bg-[#F5F5F5]">
                <span className="text-[#E74C3C]">•</span>
                <a href={guideUrl('hepatobiliyer-pankreas')} className="text-[#11528f] hover:underline">Hepatobiliyer sistem</a>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white">
                <span className="text-[#8E44AD]">•</span>
                <a href={guideUrl('hepatobiliyer-pankreas')} className="text-[#11528f] hover:underline">Pankreas</a>
              </div>
              <div className="flex items-start gap-3 p-3 bg-[#F5F5F5]">
                <span className="text-[#F39C12]">•</span>
                <a href={guideUrl('santral-sinir-sistemi')} className="text-[#11528f] hover:underline">Santral sinir sistemi</a>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white">
                <span className="text-[#1BA1E2]">•</span>
                <a href={guideUrl('uriner')} className="text-[#11528f] hover:underline">Nefropatoloji, böbrek, mesane, prostat ve testis</a>
              </div>
              <div className="flex items-start gap-3 p-3 bg-[#F5F5F5]">
                <span className="text-[#9B59B6]">•</span>
                <a href={guideUrl('ngs')} className="text-[#11528f] hover:underline">NGS</a>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white">
                <span className="text-[#E67E22]">•</span>
                <a href={guideUrl('kemik-yumusak-doku')} className="text-[#11528f] hover:underline">Kemik ve yumuşak doku patolojisi</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Uzmanlık Alanları Görselleri */}
      <div className="mb-8" id="uzmanlik-alanlari">
        <h2 className="mb-2">Uzmanlık Alanları</h2>
        <p className="text-muted-foreground mb-6">Her bölüm, genel bilgi ve ilgili blog yazılarıyla zamanla genişleyen bir patoloji okuma rehberidir.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GUIDE_SECTIONS.filter(section => section.card).map(section => (
            <a key={section.id} href={guideUrl(section.id)} className="relative overflow-hidden group block focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#11528f]">
              <ImageWithFallback src={section.card!.image} alt="" className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute inset-0 opacity-90" style={{ background: `linear-gradient(to top, ${section.card!.color}, transparent)` }} />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <h3 className="text-white mb-2">{section.title}</h3>
                <p className="text-white/90 mb-2">{section.subtitle}</p>
                <span className="text-sm font-semibold text-white underline decoration-white/60 underline-offset-4">Bölümü aç →</span>
              </div>
            </a>
          ))}
        </div>

      </div>

      <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8" id="diger-patoloji-alanlari">
        <h2 className="text-2xl text-[#11528f] mb-2">Diğer Patoloji Alanları</h2>
        <p className="text-muted-foreground mb-5">Uzmanlık ve ilgi alanlarımdan ayrı olarak, blogda yer alan diğer patoloji konularına yönelik okuma bölümleri.</p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 list-none p-0 m-0">
          {GUIDE_SECTIONS.filter(section => section.other).map(section => (
            <li key={section.id}>
              <a href={guideUrl(section.id)} className="group flex items-center gap-3 h-full rounded-xl border border-slate-200 px-4 py-3 hover:bg-blue-50 hover:border-blue-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#11528f]">
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-[#11528f] group-hover:underline">{section.title}</span>
                  <span className="block text-sm text-slate-600 mt-1">{section.subtitle}</span>
                </span>
                <ArrowRight size={18} className="shrink-0 text-[#11528f]" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* Laboratuvar Görseli */}
      <div className="mb-8">
        <div className="relative overflow-hidden">
          <ImageWithFallback
            src="/img/patoloji-laboratuvar.avif"
            alt="Patoloji Laboratuvarı"
            className="w-full h-96 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#11528f]/90 to-transparent flex items-center">
            <div className="p-12 max-w-2xl">
              <h2 className="text-white mb-4">Tıbbi Patoloji</h2>
              <p className="text-white/90 mb-4">
                Patoloji, hastalıkların nedenlerini, gelişimini ve etkilerini inceleyen
                bir tıp dalıdır.
              </p>
              <p className="text-white/90 m-0">
                Mikroskobik incelemeler ve laboratuvar testleri ile hastalıkların tanısında
                kritik rol oynar.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Önemli Not */}
      <div className="bg-[#E3F2FD] border-l-4 border-[#11528f] p-6 mb-8">
        <h3 className="mb-3">Daha Fazla Bilgi</h3>
        <p className="text-muted-foreground m-0">
          Akademik yayınlarım, araştırmalarım ve detaylı özgeçmişim için
          <strong> Akademik</strong> bölümündeki <strong>Yayınlar</strong> sayfasını ziyaret edebilirsiniz.
        </p>
      </div>

      {/* Hızlı Erişim Linkleri */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <a href="/portfolyo" className="block group">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-full hover:shadow-md transition-shadow">
            <h3 className="text-[#11528f] mb-2 group-hover:underline">Uzmanlık Alanlarım ve Akademik Bilgilerim</h3>
            <p className="text-sm text-gray-600">Portfolyo sayfasına git</p>
          </div>
        </a>

        <a href="/yayinlar" className="block group">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-full hover:shadow-md transition-shadow">
            <h3 className="text-[#DC143C] mb-2 group-hover:underline">Akademik Yayınlarım</h3>
            <p className="text-sm text-gray-600">Katıldığım bilimsel çalışmalar</p>
          </div>
        </a>

        <a href="/biyopsi-sonucu" className="block group">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-full hover:shadow-md transition-shadow">
            <h3 className="text-[#8E44AD] mb-2 group-hover:underline">Biyopsi Sonucu</h3>
            <p className="text-sm text-gray-600">Özel biyopsi değerlendirmesi ve rapor sonuçları</p>
          </div>
        </a>
      </div>
    </PageContainer>
  );
}
