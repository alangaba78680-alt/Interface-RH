import React, { useEffect, useRef } from 'react';
import { Chart, BarController, BarElement, LinearScale, CategoryScale } from 'chart.js';

// Register necessary Chart.js features
Chart.register(BarController, BarElement, LinearScale, CategoryScale);

interface SparklineProps {
  data: number[];
  color?: string;
}

export default function Sparkline({ data, color = '#634FFF' }: SparklineProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart<'bar'> | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Destroy existing chart on change to avoid duplicates
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    // Create unique bar chart matching prompt: 7 recent days
    chartInstanceRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map((_, i) => `J-${6 - i}`),
        datasets: [{
          data: data,
          backgroundColor: color,
          borderRadius: 2,
          barPercentage: 0.6,
          categoryPercentage: 0.8,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        },
        scales: {
          x: { display: false },
          y: { display: false, min: 0 }
        }
      }
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [data, color]);

  return (
    <div className="w-[64px] h-[32px] shrink-0">
      <canvas ref={canvasRef} />
    </div>
  );
}
