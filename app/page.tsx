'use client';

import { useEffect, useState, useRef } from 'react';
import PatientSelector from '@/components/PatientSelector';
import PatientInfo from '@/components/PatientInfo';
import AddPatientModal from '@/components/AddPatientModal';
import NotesPanel from '@/components/NotesPanel';
import InfoPopup from '@/components/InfoPopup';
import ControlPanel from '@/components/ControlPanel';
import HotspotPositioner from '@/components/HotspotPositioner';
import { Patient, ToothTemplate, Hotspot } from '@/types';

export default function Home() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [currentPatient, setCurrentPatient] = useState<Patient | null>(null);
  const [toothTemplate, setToothTemplate] = useState<ToothTemplate | null>(null);
  const [isAddPatientModalOpen, setIsAddPatientModalOpen] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isPositionerOpen, setIsPositionerOpen] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [hotspotsVisible, setHotspotsVisible] = useState(true);
  const modelViewerRef = useRef<any>(null);

  // Load tooth template
  useEffect(() => {
    loadToothTemplate();
  }, []);

  // Load patients list
  useEffect(() => {
    loadPatients();
  }, []);

  // Generate hotspots when template or patient changes
  useEffect(() => {
    if (toothTemplate) {
      generateHotspots();
    }
  }, [toothTemplate, currentPatient]);

  // Add model-viewer error handling
  useEffect(() => {
    const modelViewer = modelViewerRef.current;
    if (!modelViewer) return;

    const handleLoad = () => {
      console.log('3D model loaded successfully');
    };

    const handleError = (event: any) => {
      console.error('Error loading 3D model:', event);
      // Model might still work despite JSON parsing warnings in the GLB metadata
    };

    modelViewer.addEventListener('load', handleLoad);
    modelViewer.addEventListener('error', handleError);

    return () => {
      modelViewer.removeEventListener('load', handleLoad);
      modelViewer.removeEventListener('error', handleError);
    };
  }, []);

  const loadToothTemplate = async () => {
    try {
      const response = await fetch('/api/tooth-template');
      const result = await response.json();

      if (result.success) {
        setToothTemplate(result.template);
        console.log(`Loaded tooth template with ${result.template.hotspots.length} hotspots`);
      } else {
        console.error('Failed to load tooth template');
        alert('Error loading tooth template. Please refresh the page.');
      }
    } catch (error) {
      console.error('Error loading tooth template:', error);
      alert('Error loading tooth template. Please refresh the page.');
    }
  };

  const loadPatients = async () => {
    try {
      const response = await fetch('/api/patients/list');
      const result = await response.json();

      if (result.success) {
        setPatients(result.patients);
        console.log(`Loaded ${result.patients.length} patients`);
      } else {
        console.error('Failed to load patients');
      }
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const selectPatient = async (patientId: string) => {
    if (!patientId) {
      setCurrentPatient(null);
      return;
    }

    try {
      const response = await fetch(`/api/patients/${patientId}`);
      const result = await response.json();

      if (result.success) {
        setCurrentPatient(result.patient);
        console.log(`Selected patient: ${result.patient.name}`);
      } else {
        alert('Failed to load patient data');
      }
    } catch (error) {
      console.error('Error loading patient:', error);
      alert('Error loading patient data');
    }
  };

  const createNewPatient = async (name: string, patientId: string) => {
    try {
      const response = await fetch('/api/patients/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, patientId })
      });

      const result = await response.json();

      if (result.success) {
        console.log(`Created new patient: ${name} (${patientId})`);
        await loadPatients();
        await selectPatient(patientId);
        setIsAddPatientModalOpen(false);
        alert(`Patient ${name} created successfully!`);
      } else {
        alert('Error: ' + result.error);
      }
    } catch (error) {
      console.error('Error creating patient:', error);
      alert('Error creating patient');
    }
  };

  const generateHotspots = () => {
    if (!toothTemplate || !modelViewerRef.current) return;

    const modelViewer = modelViewerRef.current;

    // Clear existing hotspots
    const existingHotspots = modelViewer.querySelectorAll('.hotspot');
    existingHotspots.forEach((h: HTMLElement) => h.remove());

    // Generate new hotspots from template
    toothTemplate.hotspots.forEach((hotspot) => {
      const button = document.createElement('button');
      button.className = 'hotspot';
      button.setAttribute('slot', `hotspot-${hotspot.id}`);
      button.setAttribute(
        'data-position',
        `${hotspot.position.x} ${hotspot.position.y} ${hotspot.position.z}`
      );
      button.setAttribute(
        'data-normal',
        `${hotspot.normal.x} ${hotspot.normal.y} ${hotspot.normal.z}`
      );
      button.setAttribute('data-hotspot-id', hotspot.id.toString());

      // Apply color based on annotation status
      if (currentPatient && currentPatient.annotations[hotspot.id]) {
        button.classList.add('has-annotation');
      } else {
        button.classList.add('no-annotation');
      }

      if (!hotspotsVisible) {
        button.classList.add('hidden');
      }

      const annotationDiv = document.createElement('div');
      annotationDiv.className = 'hotspot-annotation';
      annotationDiv.textContent = hotspot.id.toString();

      button.appendChild(annotationDiv);
      modelViewer.appendChild(button);

      // Add click event
      button.addEventListener('click', () => handleHotspotClick(hotspot.id));
    });

    console.log(`Generated ${toothTemplate.hotspots.length} hotspots on model`);
  };

  const handleHotspotClick = (hotspotId: number) => {
    if (!currentPatient) {
      alert('Please select a patient first');
      return;
    }

    const hotspot = toothTemplate?.hotspots.find((h) => h.id === hotspotId);
    if (!hotspot) return;

    setSelectedHotspot(hotspot);
    setIsPopupOpen(true);

    // Pause auto-rotation
    if (modelViewerRef.current) {
      modelViewerRef.current.autoRotate = false;
    }
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false);
    setSelectedHotspot(null);

    // Resume auto-rotation
    if (modelViewerRef.current) {
      modelViewerRef.current.autoRotate = true;
    }
  };

  const handleSaveNote = async (hotspotId: number, notes: string, anatomicalName: string) => {
    if (!currentPatient) return;

    try {
      const response = await fetch(
        `/api/patients/${currentPatient.patientId}/annotations/${hotspotId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ notes, anatomicalName })
        }
      );

      const result = await response.json();

      if (result.success) {
        console.log(`Saved note for hotspot ${hotspotId}`);

        // Update local patient data
        setCurrentPatient({
          ...currentPatient,
          annotations: {
            ...currentPatient.annotations,
            [hotspotId]: result.annotation
          }
        });

        handleClosePopup();
        alert('Notes saved successfully!');
      } else {
        alert('Error saving notes: ' + result.error);
      }
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Error saving notes');
    }
  };

  const handleClearNote = async (hotspotId: number) => {
    if (!currentPatient) return;

    try {
      const response = await fetch(
        `/api/patients/${currentPatient.patientId}/annotations/${hotspotId}`,
        {
          method: 'DELETE'
        }
      );

      const result = await response.json();

      if (result.success) {
        console.log(`Cleared note for hotspot ${hotspotId}`);

        // Update local patient data
        const newAnnotations = { ...currentPatient.annotations };
        delete newAnnotations[hotspotId];

        setCurrentPatient({
          ...currentPatient,
          annotations: newAnnotations
        });

        handleClosePopup();
        alert('Notes cleared');
      } else {
        alert('Error clearing notes: ' + result.error);
      }
    } catch (error) {
      console.error('Error clearing note:', error);
      alert('Error clearing notes');
    }
  };

  const handleDeleteNote = async (hotspotId: number) => {
    if (!currentPatient) return;

    if (!confirm('Are you sure you want to delete this clinical note?')) {
      return;
    }

    await handleClearNote(hotspotId);
  };

  const handleResetCamera = () => {
    if (modelViewerRef.current) {
      modelViewerRef.current.cameraOrbit = '45deg 75deg auto';
      modelViewerRef.current.fieldOfView = '45deg';
    }
  };

  const handleZoomIn = () => {
    if (modelViewerRef.current) {
      const currentFOV = parseFloat(modelViewerRef.current.fieldOfView) || 45;
      const newFOV = Math.max(currentFOV - 5, 10);
      modelViewerRef.current.fieldOfView = `${newFOV}deg`;
    }
  };

  const handleZoomOut = () => {
    if (modelViewerRef.current) {
      const currentFOV = parseFloat(modelViewerRef.current.fieldOfView) || 45;
      const newFOV = Math.min(currentFOV + 5, 90);
      modelViewerRef.current.fieldOfView = `${newFOV}deg`;
    }
  };

  const handleToggleHotspots = () => {
    setHotspotsVisible(!hotspotsVisible);

    if (modelViewerRef.current) {
      const hotspots = modelViewerRef.current.querySelectorAll('.hotspot');
      hotspots.forEach((hotspot: HTMLElement) => {
        if (!hotspotsVisible) {
          hotspot.classList.remove('hidden');
        } else {
          hotspot.classList.add('hidden');
        }
      });
    }
  };

  const existingNote = selectedHotspot && currentPatient
    ? currentPatient.annotations[selectedHotspot.id] || null
    : null;

  return (
    <div className="container">
      <header>
        <h1>Dental Patient Records - Maxillary Third Molar</h1>
        <p>Select a patient and click hotspots to add clinical observations</p>

        <PatientSelector
          patients={patients}
          selectedPatientId={currentPatient?.patientId || null}
          onSelectPatient={selectPatient}
          onAddPatient={() => setIsAddPatientModalOpen(true)}
        />

        <PatientInfo patient={currentPatient} />
      </header>

      <AddPatientModal
        isOpen={isAddPatientModalOpen}
        onClose={() => setIsAddPatientModalOpen(false)}
        onSubmit={createNewPatient}
      />

      <div className="viewer-container" suppressHydrationWarning>
        <model-viewer
          ref={modelViewerRef}
          src="/models/tooth-fixed.glb"
          alt="3D tooth model"
          camera-controls
          auto-rotate
          shadow-intensity="1"
          environment-image="legacy"
          exposure="1.5"
          shadow-softness="0.8"
          tone-mapping="neutral"
          camera-orbit="45deg 75deg auto"
          min-camera-orbit="auto auto auto"
          max-camera-orbit="auto auto auto"
          field-of-view="auto"
          interaction-prompt="none"
          ar
          ar-modes="webxr scene-viewer quick-look"
          suppressHydrationWarning
        >
          <div className="progress-bar" slot="progress-bar">
            <div className="update-bar"></div>
          </div>
        </model-viewer>
      </div>

      <InfoPopup
        isOpen={isPopupOpen}
        hotspot={selectedHotspot}
        existingNote={existingNote}
        patientName={currentPatient?.name || ''}
        onClose={handleClosePopup}
        onSave={handleSaveNote}
        onClear={handleClearNote}
      />

      <ControlPanel
        onResetCamera={handleResetCamera}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onToggleHotspots={handleToggleHotspots}
        onEditPositions={() => setIsPositionerOpen(true)}
        hotspotsVisible={hotspotsVisible}
      />

      <HotspotPositioner
        isOpen={isPositionerOpen}
        onClose={() => setIsPositionerOpen(false)}
        onSave={(hotspots) => {
          if (toothTemplate) {
            setToothTemplate({ ...toothTemplate, hotspots });
          }
        }}
        initialHotspots={toothTemplate?.hotspots || []}
        modelViewerRef={modelViewerRef}
      />

      <NotesPanel
        patient={currentPatient}
        hotspots={toothTemplate?.hotspots || []}
        onEditNote={handleHotspotClick}
        onDeleteNote={handleDeleteNote}
      />
    </div>
  );
}
