import React from 'react';
import { Link } from 'react-router-dom';
import { IMAGES } from '../../types';
import { SmartImage } from '../../components/common/UI';

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#0B4D26] mb-2">About DYEOTHS</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0A2B4C] tracking-tight [text-wrap:balance]">
            District Youth Employment, Opportunities & Talent Management System
          </h1>
          <p className="mt-4 text-base text-[#5B6B7A] leading-relaxed">
            Youth Opportunities Hub (DYEOTHS) connects young graduates, TVET technicians, entrepreneurs, employers, NGOs, and public institutions inside one transparent digital ecosystem. Launched to support Murambi Youth Opportunity Network in Musanze District, the platform is architected to scale cleanly across every sector and district in Rwanda.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/register" className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1B7A3D] hover:bg-[#1B7A3D] rounded-lg">
              Join as Member
            </Link>
            <Link to="/become-partner" className="px-5 py-2.5 text-sm font-semibold text-[#0A2B4C] bg-white border border-[#DDE5E0] hover:border-[#0A2B4C] rounded-lg">
              Partner With Us
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#DDE5E0] min-h-[280px]">
          <SmartImage
            src={IMAGES.hero}
            alt="Musanze District young professionals"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <section className="bg-white border border-[#DDE5E0] rounded-xl p-8">
        <h2 className="text-2xl font-bold text-[#0A2B4C] mb-6">Multi-District & Multi-Sector Hierarchy</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 bg-[#F4F7F5] rounded-xl border border-[#DDE5E0]">
            <p className="text-xs font-mono text-[#5B6B7A]">01</p>
            <h3 className="text-base font-bold text-[#0A2B4C] mt-1">District Super Admin</h3>
            <p className="text-sm text-[#5B6B7A] mt-2">
              Manages district settings, creates sectors, appoints sector administrators with granular permissions, approves employer and partner requests, and monitors district-wide reports.
            </p>
          </div>
          <div className="p-5 bg-[#F4F7F5] rounded-xl border border-[#DDE5E0]">
            <p className="text-xs font-mono text-[#5B6B7A]">02</p>
            <h3 className="text-base font-bold text-[#0A2B4C] mt-1">Sector Administrators</h3>
            <p className="text-sm text-[#5B6B7A] mt-2">
              Operate strictly within their assigned sectors (such as Murambi, Muhoza, Cyuve, Kinigi, or Busogo) to verify youth profiles, publish opportunities, manage trainings, and track outcomes.
            </p>
          </div>
          <div className="p-5 bg-[#F4F7F5] rounded-xl border border-[#DDE5E0]">
            <p className="text-xs font-mono text-[#5B6B7A]">03</p>
            <h3 className="text-base font-bold text-[#0A2B4C] mt-1">Youth Members & Partners</h3>
            <p className="text-sm text-[#5B6B7A] mt-2">
              Youth register publicly to build CVs, apply to roles, and join trainings. Employers and organizations submit public requests directly without unnecessary account friction.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
