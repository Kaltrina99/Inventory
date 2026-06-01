import React, { useState, useEffect } from 'react';
import { Database, Server, CheckCircle2, AlertCircle, Copy, RotateCw, PlayCircle, ShieldCheck, X } from 'lucide-react';
import { Language } from '../translations';

interface DbSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export function DbSettingsModal({ isOpen, onClose, language }: DbSettingsModalProps) {
  const [host, setHost] = useState('127.0.0.1');
  const [port, setPort] = useState(1433);
  const [database, setDatabase] = useState('AureliaDB');
  const [username, setUsername] = useState('sa');
  const [password, setPassword] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string } | null>(null);
  const [migrating, setMigrating] = useState(false);
  const [migrationResult, setMigrationResult] = useState<{ success?: boolean; message?: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Load configured settings on component load and whenever modal is opened
  useEffect(() => {
    if (isOpen) {
      fetch('/api/db/config')
        .then((res) => res.json())
        .then((data) => {
          if (data) {
            if (data.host) setHost(data.host);
            if (data.port) setPort(Number(data.port));
            if (data.database) setDatabase(data.database);
            if (data.username) setUsername(data.username);
            if (data.password) setPassword(data.password);
            setEnabled(!!data.enabled);
          }
        })
        .catch((err) => console.error('Failed to load DB settings:', err));
    }
  }, [isOpen]);

  const handleSaveSettings = async () => {
    try {
      const response = await fetch('/api/db/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host, port, database, username, password, enabled }),
      });
      const data = await response.json();
      if (data.success) {
        alert(language === 'sq' ? 'Cilësimet e bazës së të dhënave u ruajtën!' : 'Database credentials saved successfully!');
        // Refresh the page or signal app state if needed
      }
    } catch (err) {
      alert(language === 'sq' ? 'Gabim gjatë ruajtjes së cilësimeve' : 'Failed to save database credentials');
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const response = await fetch('/api/db/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host, port, database, username, password }),
      });
      const data = await response.json();
      setTestResult(data);
    } catch (err: any) {
      setTestResult({ success: false, message: 'Could not contact Express backend API.' });
    } finally {
      setTesting(false);
    }
  };

  const handleRunMigrations = async () => {
    setMigrating(true);
    setMigrationResult(null);
    try {
      const response = await fetch('/api/db/migrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      setMigrationResult(data);
    } catch (err: any) {
      setMigrationResult({ success: false, message: 'Could not execute migration API script.' });
    } finally {
      setMigrating(false);
    }
  };

  const migrationSql = `\
-- =========================================================
-- AURELIA BRIDAL - INITIAL DATABASE SCHEMA MIGRATION SCRIPT
-- Dialect: Microsoft SQL Server (MSSQL / Local SQL Server Express)
-- =========================================================

-- 1. CLUSTERED INDEXED SYSTEM STYLE INVENTORY
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Dresses' AND xtype='U')
BEGIN
  CREATE TABLE Dresses (
    id NVARCHAR(100) PRIMARY KEY,
    code NVARCHAR(100) NOT NULL,
    brand NVARCHAR(100),
    collection NVARCHAR(255),
    color NVARCHAR(100),
    colors NVARCHAR(MAX),
    image NVARCHAR(MAX),
    purchasePrice DECIMAL(18,2) DEFAULT 0,
    borderCost DECIMAL(18,2) DEFAULT 0,
    retailPrice DECIMAL(18,2) DEFAULT 0,
    wholesalePrice DECIMAL(18,2) DEFAULT 0,
    wholesaleMinQty INT DEFAULT 1,
    description NVARCHAR(MAX),
    totalStock INT DEFAULT 0,
    status NVARCHAR(50),
    isArchived BIT DEFAULT 0,
    sizes_38 INT DEFAULT 0,
    sizes_40 INT DEFAULT 0,
    sizes_42 INT DEFAULT 0,
    sizes_44 INT DEFAULT 0,
    sizes_46 INT DEFAULT 0,
    sizes_48 INT DEFAULT 0,
    sizes_50 INT DEFAULT 0,
    createdAt NVARCHAR(100)
  )
END;

-- 2. PARTNER BOUTIQUE CLIENT REGISTRATION DECK
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Clients' AND xtype='U')
BEGIN
  CREATE TABLE Clients (
    id NVARCHAR(100) PRIMARY KEY,
    name NVARCHAR(255) NOT NULL,
    handle NVARCHAR(255),
    phone NVARCHAR(100),
    type NVARCHAR(50),
    company NVARCHAR(255),
    email NVARCHAR(255)
  )
END;

-- 3. INTERACTIVE TRANS-MULTI SALES INVENTORY
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Sales' AND xtype='U')
BEGIN
  CREATE TABLE Sales (
    id NVARCHAR(100) PRIMARY KEY,
    clientId NVARCHAR(100),
    clientName NVARCHAR(255),
    clientHandle NVARCHAR(255),
    date NVARCHAR(100),
    dressId NVARCHAR(100),
    dressCode NVARCHAR(100),
    sizeSelected NVARCHAR(50),
    quantity INT DEFAULT 1,
    unitPrice DECIMAL(18,2) DEFAULT 0,
    totalPrice DECIMAL(18,2) DEFAULT 0,
    isOnlineOrder BIT DEFAULT 0,
    orderSource NVARCHAR(100),
    status NVARCHAR(100),
    items NVARCHAR(MAX)
  )
END;
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(migrationSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
      <div className="bg-[#FAF9F5] rounded-3xl border border-[#EBE8E0] max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Modal Header */}
        <div className="p-6 md:p-8 flex justify-between items-center bg-white border-b border-[#EAE7DF] shrink-0">
          <div className="space-y-1">
            <span className="text-[10px] tracking-[0.25em] uppercase text-[#C48B58] font-black block">
              {language === 'sq' ? 'Konektiviteti i Pavarur' : 'Bespoke DB Connectors'}
            </span>
            <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
              {language === 'sq' ? 'Cilësimet e Bazës së të Dhënave MS SQL Server' : 'MSSQL Server Engine Setup'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 border border-[#E5E5E1] rounded-full hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-zinc-500" />
          </button>
        </div>

        {/* Modal Scroll Container */}
        <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1">
          <p className="text-xs text-[#757570] font-medium max-w-2xl">
            {language === 'sq' 
              ? 'Lidheni aplikacionin direkt me bazën tuaj lokale ose në cloud Microsoft SQL Server. Kjo ju lejon të eksportoni aplikacionin jashtë Google AI Studio dhe të keni kontroll të plotë mbi të dhënat tuaja.' 
              : 'Link your wedding salon platform to a local or cloud MSSQL instance. Configure credentials here to bypass the sandbox state and host this system on your local hardware.'}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Form Setup Fields */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EBE8E0] p-6 space-y-5">
              <div className="flex items-center space-x-2.5 pb-2.5 border-b border-[#FAF9F5]">
                <Server className="w-4 h-4 text-amber-600" />
                <h3 className="font-serif text-sm font-bold text-[#1A1A1A]">
                  {language === 'sq' ? 'Të dhënat e Koneksionit' : 'Connection Details'}
                </h3>
              </div>

              {/* Host & Port Row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 space-y-1">
                  <label className="block text-[9px] font-black uppercase tracking-wider text-zinc-500">
                    {language === 'sq' ? 'Server (Host)' : 'Server Host'}
                  </label>
                  <input
                    type="text"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    className="w-full bg-[#FAF9F5] border border-[#DCDAD2] rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#C48B58] transition-all font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[9px] font-black uppercase tracking-wider text-zinc-500">
                    {language === 'sq' ? 'Porti' : 'Port'}
                  </label>
                  <input
                    type="number"
                    value={port}
                    onChange={(e) => setPort(Number(e.target.value))}
                    className="w-full bg-[#FAF9F5] border border-[#DCDAD2] rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#C48B58] transition-all font-mono"
                  />
                </div>
              </div>

              {/* Db Name */}
              <div className="space-y-1">
                <label className="block text-[9px] font-black uppercase tracking-wider text-zinc-500">
                  {language === 'sq' ? 'Emri i Database' : 'Database Name'}
                </label>
                <input
                  type="text"
                  value={database}
                  onChange={(e) => setDatabase(e.target.value)}
                  className="w-full bg-[#FAF9F5] border border-[#DCDAD2] rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#C48B58] transition-all font-mono"
                />
              </div>

              {/* Credentials */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[9px] font-black uppercase tracking-wider text-zinc-500">
                    {language === 'sq' ? 'Përdoruesi (sa)' : 'Username (sa)'}
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-[#FAF9F5] border border-[#DCDAD2] rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#C48B58] transition-all font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[9px] font-black uppercase tracking-wider text-zinc-500">
                    {language === 'sq' ? 'Fjalëkalimi (Password)' : 'Password'}
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#FAF9F5] border border-[#DCDAD2] rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#C48B58] transition-all font-mono"
                  />
                </div>
              </div>

              {/* Sync Toggle */}
              <div className="p-3.5 bg-[#FAF9F5] rounded-xl border border-[#EBE8E0] flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="block text-[11px] font-bold text-[#1A1A1A]">
                    {language === 'sq' ? 'Aktivizo SQL Server' : 'Enable SQL Server Sync'}
                  </span>
                  <span className="block text-[9px] text-[#70706B] font-medium leading-tight max-w-[220px]">
                    {language === 'sq' 
                      ? 'Nëse aktivizohet, të dhënat do të sinkronizohen direkt.' 
                      : 'Sync catalog data live with MSSQL database engine.'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                  className="w-4 w-4 bg-zinc-950 accent-zinc-950 rounded cursor-pointer"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testing}
                  className="flex items-center space-x-1 border border-zinc-200 hover:bg-zinc-50 text-[10px] px-3.5 py-2 rounded-lg font-bold uppercase transition-all disabled:opacity-50 cursor-pointer"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
                  <span>{language === 'sq' ? 'Testo Lidhjen' : 'Test Connection'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="flex items-center space-x-1 bg-[#1A1A1A] hover:bg-black text-white text-[10px] px-4 py-2.5 rounded-lg font-bold uppercase transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                  <span>{language === 'sq' ? 'Ruaj Cilësimet' : 'Save Connection'}</span>
                </button>
              </div>

              {/* Test Results */}
              {testResult && (
                <div className={`p-3 rounded-lg flex items-start gap-2 border text-[10px] ${
                  testResult.success 
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950' 
                    : 'bg-red-50 border-red-150 text-red-950'
                }`}>
                  {testResult.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-650 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-extrabold">{testResult.success ? 'Success!' : 'Connection Error'}</p>
                    <p className="mt-0.5 font-mono leading-tight">{testResult.message}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Automation Schemes (Right Column) */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EBE8E0] p-6 space-y-5">
              <div className="flex items-center space-x-2.5 pb-2.5 border-b border-[#FAF9F5]">
                <Database className="w-4 h-4 text-amber-600" />
                <h3 className="font-serif text-sm font-bold text-[#1A1A1A]">
                  {language === 'sq' ? 'Skema & Migrimi' : 'SQL Tables Schema'}
                </h3>
              </div>

              {/* Active migration handler */}
              <div className="bg-[#FAF9F5] rounded-xl border border-[#EBE8E0] p-3.5 space-y-2.5">
                <span className="block text-[9px] font-black uppercase tracking-wider text-zinc-900">
                  {language === 'sq' ? 'Krijimi i Tabelave' : 'Auto Schema Builder'}
                </span>
                <p className="text-[10px] text-zinc-500 leading-normal">
                  {language === 'sq' 
                    ? 'Krijoni me një klikim tabelat Dresses, Clients dhe Sales nё SQL Server.'
                    : 'Instantiate database tables automatically with a single query run.'}
                </p>
                <button
                  onClick={handleRunMigrations}
                  disabled={migrating || !enabled}
                  className={`w-full flex items-center justify-center space-x-1.5 text-white text-[9px] font-black uppercase tracking-wider py-2.5 rounded-lg transition-all cursor-pointer ${
                    enabled 
                      ? 'bg-amber-600 hover:bg-amber-700 shadow-sm' 
                      : 'bg-zinc-200 text-zinc-400 pointer-events-none'
                  }`}
                  title={!enabled ? 'Enable & save connection credentials first.' : ''}
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  <span>{migrating ? 'Migrating...' : (language === 'sq' ? 'KRIJO TABELAT NË MSSQL' : 'RUN DB MIGRATION')}</span>
                </button>

                {migrationResult && (
                  <div className={`p-2 rounded border text-[9px] font-mono whitespace-pre-wrap ${
                    migrationResult.success ? 'bg-emerald-50 border-emerald-100 text-emerald-950' : 'bg-red-50 border-red-100 text-red-900'
                  }`}>
                    {migrationResult.message}
                  </div>
                )}
              </div>

              {/* Schema Clipboard */}
              <div className="space-y-2 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase tracking-wider text-zinc-900">
                    {language === 'sq' ? 'Skripti DDL' : 'DDL Script Schema'}
                  </span>
                  <button
                    onClick={copyToClipboard}
                    className="text-[9px] text-[#C48B58] hover:text-amber-800 font-extrabold uppercase flex items-center space-x-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="bg-[#1A1A1A] p-2.5 rounded-lg text-[8px] font-mono leading-tight text-zinc-400 overflow-y-auto max-h-[110px] whitespace-pre">
                  {migrationSql}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-6 bg-white border-t border-[#EAE7DF] flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-zinc-950 hover:bg-black text-white text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer"
          >
            {language === 'sq' ? 'Mbyll' : 'Dismiss Settings'}
          </button>
        </div>

      </div>
    </div>
  );
}
