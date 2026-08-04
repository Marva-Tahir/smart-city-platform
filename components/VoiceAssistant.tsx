"use client";

import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMicrophone, faMicrophoneSlash, faSpinner, faCheck, faTimes } from '@fortawesome/free-solid-svg-icons';

type VoiceAssistantProps = {
  onTranscript: (text: string) => void;
  onCategory?: (category: string) => void;
  disabled?: boolean;
};

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  health: ['hospital', 'health', 'medical', 'doctor', 'ambulance', 'dengue', 'polio', 'vaccine', 'clinic', 'medicine'],
  transport: ['road', 'traffic', 'bus', 'metro', 'signal', 'pothole', 'speed', 'accident', 'vehicle', 'parking'],
  water: ['water', 'pipe', 'leak', 'drainage', 'sewage', 'flood', 'pipeline', 'tap', 'supply'],
  electricity: ['electric', 'power', 'light', 'outage', 'load shedding', 'pole', 'wire', 'voltage'],
  municipal: ['garbage', 'waste', 'cleaning', 'permit', 'license', 'park', 'garden', 'street', 'building'],
  emergency: ['fire', 'emergency', 'police', 'crime', 'urgent', 'immediate', 'danger', 'accident'],
};

export default function VoiceAssistant({ onTranscript, onCategory, disabled }: VoiceAssistantProps) {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [support, setSupport] = useState(true);

  useEffect(() => {
    // Check if browser supports speech recognition
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setSupport(false);
      setError('Voice recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
    }
  }, []);

  const startListening = () => {
    if (!support) {
      setError('Voice recognition not supported');
      return;
    }

    setError(null);
    setTranscript('');
    setIsListening(true);
    setIsProcessing(true);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const current = event.resultIndex;
      const result = event.results[current];
      const transcriptText = result[0].transcript;
      
      setTranscript(transcriptText);
      
      if (result.isFinal) {
        setIsProcessing(false);
        setIsListening(false);
        onTranscript(transcriptText);
        
        // Auto-detect category
        const detectedCategory = detectCategory(transcriptText);
        if (detectedCategory && onCategory) {
          onCategory(detectedCategory);
        }
        
        // Speak confirmation
        speakResponse(`I understood: ${transcriptText}. Complaint noted.`);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      setIsProcessing(false);
      setError(`Error: ${event.error}. Please try again.`);
    };

    recognition.onend = () => {
      setIsListening(false);
      setIsProcessing(false);
    };

    recognition.start();

    // Store recognition instance to stop if needed
    (window as any).recognition = recognition;
  };

  const stopListening = () => {
    if ((window as any).recognition) {
      (window as any).recognition.stop();
    }
    setIsListening(false);
    setIsProcessing(false);
  };

  const detectCategory = (text: string): string | null => {
    const lowerText = text.toLowerCase();
    
    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
      for (const keyword of keywords) {
        if (lowerText.includes(keyword)) {
          return category;
        }
      }
    }
    return null;
  };

  const speakResponse = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!support) {
    return (
      <div className="text-sm text-yellow-400 flex items-center gap-2">
        <FontAwesomeIcon icon={faTimes} className="w-4 h-4" />
        Voice not supported in this browser
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          disabled={disabled || isProcessing}
          className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
            isListening 
              ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse' 
              : isProcessing
              ? 'bg-yellow-600 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          <FontAwesomeIcon 
            icon={isListening ? faMicrophone : isProcessing ? faSpinner : faMicrophone} 
            className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} 
          />
          {isListening ? 'Listening...' : isProcessing ? 'Processing...' : '🎤 Speak Complaint'}
        </button>
        
        {transcript && (
          <span className="text-sm text-gray-300 bg-black/30 px-3 py-1 rounded-full border border-white/10">
            "{transcript}"
          </span>
        )}
      </div>

      {error && (
        <div className="text-sm text-red-400 flex items-center gap-2">
          <FontAwesomeIcon icon={faTimes} className="w-4 h-4" />
          {error}
        </div>
      )}

      {transcript && !isListening && (
        <div className="text-xs text-gray-400 flex items-center gap-2">
          <FontAwesomeIcon icon={faCheck} className="w-3 h-3 text-green-400" />
          Voice input accepted. Click Submit when ready.
        </div>
      )}
    </div>
  );
}