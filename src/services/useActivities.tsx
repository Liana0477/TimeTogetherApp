
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Aktivitaet, Nutzer } from '../types';
import { aktivitaetService } from './activityService';

interface AktivitaetenContextTyp {
  aktivitaeten: Aktivitaet[];
  aktivitaetNachIdAbrufen: (id: string) => Aktivitaet | undefined;
  nutzerNachIdAbrufen: (id: string) => Nutzer | undefined;
  aktivitaetErstellen: (
    aktivitaet: Omit<Aktivitaet, 'aktivitaeten_nr' | 'aktuelle_teilnehmer' | 'teilnehmer' | 'kommentare' | 'bewertungen'>,
    ersteller: Nutzer
  ) => void;
  aktivitaetBeitreten:  (aktivitaetId: string, nutzer: Nutzer)       => void;
  aktivitaetVerlassen:  (aktivitaetId: string, nutzerNr: string)      => void;
  // Kommentar-Funktionen
  kommentarHinzufuegen:  (aktivitaetId: string, nutzerNr: string, nutzerName: string, text: string) => void;
  kommentarLoeschen:     (aktivitaetId: string, kommentareNr: string, nutzerNr: string)              => void;
  // Bewertungs-Funktion
  bewertungAbgebenOderAktualisieren: (aktivitaetId: string, nutzerNr: string, bewertung: number) => void;
}

const AktivitaetenContext = createContext<AktivitaetenContextTyp | undefined>(undefined);

export function AktivitaetenAnbieter({ children }: { children: ReactNode }) {
  const [aktivitaeten, setAktivitaeten] = useState<Aktivitaet[]>(aktivitaetService.alleAktivitaetenAbrufen());

  // State nach jeder Änderung aus dem Service neu laden
  const aktualisieren = () => {
    setAktivitaeten([...aktivitaetService.alleAktivitaetenAbrufen()]);
  };

  const aktivitaetErstellen = (
    aktivitaet: Omit<Aktivitaet, 'aktivitaeten_nr' | 'aktuelle_teilnehmer' | 'teilnehmer' | 'kommentare' | 'bewertungen'>,
    ersteller: Nutzer
  ) => {
    aktivitaetService.aktivitaetErstellen(aktivitaet, ersteller);
    aktualisieren();
  };

  const aktivitaetBeitreten = (aktivitaetId: string, nutzer: Nutzer) => {
    aktivitaetService.aktivitaetBeitreten(aktivitaetId, nutzer);
    aktualisieren();
  };

  const aktivitaetVerlassen = (aktivitaetId: string, nutzerNr: string) => {
    aktivitaetService.aktivitaetVerlassen(aktivitaetId, nutzerNr);
    aktualisieren();
  };

  // Kommentar hinzufügen
  const kommentarHinzufuegen = (aktivitaetId: string, nutzerNr: string, nutzerName: string, text: string) => {
    aktivitaetService.kommentarHinzufuegen(aktivitaetId, nutzerNr, nutzerName, text);
    aktualisieren();
  };

  // Kommentar löschen
  const kommentarLoeschen = (aktivitaetId: string, kommentareNr: string, nutzerNr: string) => {
    aktivitaetService.kommentarLoeschen(aktivitaetId, kommentareNr, nutzerNr);
    aktualisieren();
  };

  // Bewertung abgeben oder aktualisieren
  const bewertungAbgebenOderAktualisieren = (aktivitaetId: string, nutzerNr: string, bewertung: number) => {
    aktivitaetService.bewertungAbgebenOderAktualisieren(aktivitaetId, nutzerNr, bewertung);
    aktualisieren();
  };

  return (
    <AktivitaetenContext.Provider
      value={{
        aktivitaeten,
        aktivitaetNachIdAbrufen: (id) => aktivitaeten.find(a => a.aktivitaeten_nr === id),
        nutzerNachIdAbrufen:     aktivitaetService.nutzerNachIdAbrufen.bind(aktivitaetService),
        aktivitaetErstellen,
        aktivitaetBeitreten,
        aktivitaetVerlassen,
        kommentarHinzufuegen,
        kommentarLoeschen,
        bewertungAbgebenOderAktualisieren,
      }}
    >
      {children}
    </AktivitaetenContext.Provider>
  );
}

export function useAktivitaeten() {
  const context = useContext(AktivitaetenContext);
  if (context === undefined) {
    throw new Error('useAktivitaeten muss innerhalb von AktivitaetenAnbieter verwendet werden');
  }
  return context;
}
