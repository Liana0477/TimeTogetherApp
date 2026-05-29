
import { Nutzer } from '../types';

// Schlüssel für localStorage damit die Session Seitenreloads überlebt
const SPEICHER_SCHLUESSEL = 'timetogether_nutzer';

class AuthService {
  private aktuellerNutzer: Nutzer | null = null;

  constructor() {
    // Beim Start: Nutzer aus localStorage laden falls vorhanden
    const gespeichert = localStorage.getItem(SPEICHER_SCHLUESSEL);
    if (gespeichert) {
      try {
        this.aktuellerNutzer = JSON.parse(gespeichert);
      } catch {
        // Ungültige Daten → ignorieren
        this.aktuellerNutzer = null;
        localStorage.removeItem(SPEICHER_SCHLUESSEL);
      }
    }
  }

  // Anmelden
  anmelden(email: string, passwort: string): boolean {
    if (email && passwort) {
      this.aktuellerNutzer = {
        nutzer_nr: '1',
        name: 'Mustermann',
        vorname: 'Max',
        geburtsdatum: 23,
        avatar_farbe: 'blue',
        bio: 'Informatik-Student | Liebt Kaffee, Klettern und gute Gespräche',
        interessen: ['Sport', 'Technologie', 'Reisen', 'Kaffee', 'Gaming'],
        universitaet: 'TU München',
        studiengang: 'Informatik'
      };
      // Session im Browser speichern
      localStorage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify(this.aktuellerNutzer));
      return true;
    }
    return false;
  }

  // Registrieren
  registrieren(nutzerdaten: Partial<Nutzer> & { email: string; passwort: string }): Nutzer {
    const neuerNutzer: Nutzer = {
      nutzer_nr: String(Date.now()),
      name: nutzerdaten.name || 'Neuer Nutzer',
      vorname: nutzerdaten.vorname,
      geburtsdatum: nutzerdaten.geburtsdatum || 18,
      avatar_farbe: nutzerdaten.avatar_farbe || 'blue',
      bio: nutzerdaten.bio || '',
      interessen: nutzerdaten.interessen || [],
      universitaet: nutzerdaten.universitaet,
      studiengang: nutzerdaten.studiengang
    };

    this.aktuellerNutzer = neuerNutzer;
    // Session im Browser speichern
    localStorage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify(neuerNutzer));
    return neuerNutzer;
  }

  // Abmelden
  abmelden(): void {
    this.aktuellerNutzer = null;
    // Session aus Browser entfernen
    localStorage.removeItem(SPEICHER_SCHLUESSEL);
  }

  // Aktuellen Nutzer abrufen
  aktuellenNutzerAbrufen(): Nutzer | null {
    return this.aktuellerNutzer;
  }

  // Anmeldestatus prüfen
  istAngemeldet(): boolean {
    return this.aktuellerNutzer !== null;
  }
}

export const authService = new AuthService();
