import React from 'react';
import { BarChart3, Zap } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="border-b border-border/50 bg-card/30 backdrop-blur-xl sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary">
              <BarChart3 className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                CryptoScreener
                <Zap className="h-4 w-4 text-primary animate-pulse" />
              </h1>
              <p className="text-xs text-muted-foreground">Криптовалютный скринер в реальном времени</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <a href="#" className="text-sm text-primary font-medium border-b-2 border-primary pb-1">
              Скринер
            </a>
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Графики
            </a>
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Новости
            </a>
            <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Портфолио
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
};
