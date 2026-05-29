
import { Aktivitaet, Kommentar, Bewertung, Nutzer } from '../types';
import { INITIALE_AKTIVITAETEN, MOCK_NUTZER } from '../data/mockData';

class AktivitaetService {
  private aktivitaeten: Aktivitaet[] = [...INITIALE_AKTIVITAETEN];

  // Alle Aktivitäten abrufen
  alleAktivitaetenAbrufen(): Aktivitaet[] {
    return this.aktivitaeten;
  }

  // Aktivität nach aktivitaeten_nr
  aktivitaetNachIdAbrufen(id: string): Aktivitaet | undefined {
    return this.aktivitaeten.find(a => a.aktivitaeten_nr === id);
  }

  // Nutzer nach nutzer_nr finden
  nutzerNachIdAbrufen(id: string): Nutzer | undefined {
    return MOCK_NUTZER.find(n => n.nutzer_nr === id);
  }

  // Aktivität erstellen
  aktivitaetErstellen(
    aktivitaet: Omit<Aktivitaet, 'aktivitaeten_nr' | 'aktuelle_teilnehmer' | 'teilnehmer' | 'kommentare' | 'bewertungen'>,
    ersteller: Nutzer
  ): Aktivitaet {
    const neueAktivitaet: Aktivitaet = {
      ...aktivitaet,
      aktivitaeten_nr: String(Date.now()),
      aktuelle_teilnehmer: 1,
      teilnehmer: [ersteller],
      kommentare: [],
      bewertungen: []
    };

    this.aktivitaeten = [neueAktivitaet, ...this.aktivitaeten];
    return neueAktivitaet;
  }

  // Aktivität beitreten
  aktivitaetBeitreten(aktivitaetId: string, nutzer: Nutzer): void {
    this.aktivitaeten = this.aktivitaeten.map(aktivitaet => {
      if (aktivitaet.aktivitaeten_nr === aktivitaetId) {
        const bereitsAngemeldet = aktivitaet.teilnehmer.some(t => t.nutzer_nr === nutzer.nutzer_nr);
        if (!bereitsAngemeldet && aktivitaet.aktuelle_teilnehmer < aktivitaet.max_anzahl) {
          return {
            ...aktivitaet,
            aktuelle_teilnehmer: aktivitaet.aktuelle_teilnehmer + 1,
            teilnehmer: [...aktivitaet.teilnehmer, nutzer]
          };
        }
      }
      return aktivitaet;
    });
  }

  // Aktivität verlassen
  aktivitaetVerlassen(aktivitaetId: string, nutzerNr: string): void {
    this.aktivitaeten = this.aktivitaeten.map(aktivitaet => {
      if (aktivitaet.aktivitaeten_nr === aktivitaetId) {
        const istTeilnehmer = aktivitaet.teilnehmer.some(t => t.nutzer_nr === nutzerNr);
        if (istTeilnehmer) {
          return {
            ...aktivitaet,
            aktuelle_teilnehmer: Math.max(1, aktivitaet.aktuelle_teilnehmer - 1),
            teilnehmer: aktivitaet.teilnehmer.filter(t => t.nutzer_nr !== nutzerNr)
          };
        }
      }
      return aktivitaet;
    });
  }

  // KOMMENTAR hinzufügen
  kommentarHinzufuegen(aktivitaetId: string, nutzerNr: string, nutzerName: string, text: string): void {
    const neuerKommentar: Kommentar = {
      kommentare_nr: String(Date.now()),
      nutzer_nr: nutzerNr,
      nutzer_name: nutzerName,
      text: text.trim(),
      zeitstempel: new Date().toISOString()
    };

    this.aktivitaeten = this.aktivitaeten.map(aktivitaet => {
      if (aktivitaet.aktivitaeten_nr === aktivitaetId) {
        return {
          ...aktivitaet,
          kommentare: [...aktivitaet.kommentare, neuerKommentar]
        };
      }
      return aktivitaet;
    });
  }

  // BEWERTUNG abgeben / überschreiben
  bewertungAbgebenOderAktualisieren(aktivitaetId: string, nutzerNr: string, bewertungWert: number): void {
    const bereinigterWert = Math.min(5, Math.max(1, bewertungWert));

    this.aktivitaeten = this.aktivitaeten.map(aktivitaet => {
      if (aktivitaet.aktivitaeten_nr === aktivitaetId) {
        const aktualisterteBewertungen: Bewertung[] = [
          ...aktivitaet.bewertungen.filter(b => b.nutzer_nr !== nutzerNr),
          { nutzer_nr: nutzerNr, bewertung: bereinigterWert }
        ];
        return { ...aktivitaet, bewertungen: aktualisterteBewertungen };
      }
      return aktivitaet;
    });
  }

  // KOMMENTAR löschen nur eigene
  kommentarLoeschen(aktivitaetId: string, kommentareNr: string, nutzerNr: string): void {
    this.aktivitaeten = this.aktivitaeten.map(aktivitaet => {
      if (aktivitaet.aktivitaeten_nr === aktivitaetId) {
        return {
          ...aktivitaet,
          kommentare: aktivitaet.kommentare.filter(
            k => !(k.kommentare_nr === kommentareNr && k.nutzer_nr === nutzerNr)
          )
        };
      }
      return aktivitaet;
    });
  }

  // Aktivitäten filtern
  aktivitaetenFiltern(
    suchbegriff: string = '',
    kategorie: string = 'alle',
    nurZukuenftige: boolean = true
  ): Aktivitaet[] {
    return this.aktivitaeten.filter(aktivitaet => {
      const trefferSuche =
        aktivitaet.titel.toLowerCase().includes(suchbegriff.toLowerCase()) ||
        aktivitaet.beschreibung.toLowerCase().includes(suchbegriff.toLowerCase());

      const trefferKategorie = kategorie === 'alle' || aktivitaet.kategorie === kategorie;

      const trefferDatum = !nurZukuenftige || new Date(aktivitaet.datum) >= new Date();

      return trefferSuche && trefferKategorie && trefferDatum;
    }).sort((a, b) => new Date(a.datum).getTime() - new Date(b.datum).getTime());
  }
}

export const aktivitaetService = new AktivitaetService();
