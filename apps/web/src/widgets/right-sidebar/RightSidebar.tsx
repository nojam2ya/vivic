import React, { useState, useEffect } from 'react';
import { useEditorStore } from '@/shared/store/useEditorStore';
import { selectSelectedBlock } from '@/shared/store/selectors';
import { Sketch as SketchPicker } from '@uiw/react-color';

function ColorFieldOption({ selectedNodeId, tokenKey, initialColor }: { selectedNodeId: string, tokenKey: string, initialColor: string }) {
  const [localColor, setLocalColor] = useState(initialColor);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => { setLocalColor(initialColor); }, [selectedNodeId, initialColor]);

  return (
    <div className="flex flex-col gap-2 relative">
       <label className="text-[10px] text-[var(--text-secondary)]">{tokenKey}</label>
       <button 
         className="w-full h-8 border border-[var(--surface-border)] rounded shadow-sm relative overflow-hidden flex items-center justify-center cursor-pointer" 
         onClick={() => setIsOpen(!isOpen)} 
       >
         {/* 체커보드 배경 (투명도 지원 시각화용) */}
         <div className="absolute inset-0 z-0 opacity-20" style={{ backgroundImage: 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)', backgroundSize: '10px 10px', backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0px' }}></div>
         {/* 실제 색상 커버 */}
         <div className="absolute inset-0 z-10" style={{ background: localColor || 'transparent' }}></div>
       </button>
       
       {isOpen && (
         <div className="relative">
           <div className="fixed inset-0 z-[40]" onClick={() => setIsOpen(false)} />
           <div className="absolute top-1 right-0 z-[50] mt-1 p-2 bg-white dark:bg-zinc-800 rounded shadow-xl border border-[var(--surface-border)]">
             <SketchPicker 
               color={localColor}
               onChange={(color: any) => setLocalColor(color.hexa || color.hex)}
               style={{ width: '220px' }}
             />
             <div className="flex justify-end mt-2">
                 <button 
                  className="text-xs bg-[var(--color-primary)] text-white px-3 py-1 rounded"
                  onClick={() => {
                    useEditorStore.getState().updateBlockTokens(selectedNodeId, { [tokenKey]: localColor }, true);
                    setIsOpen(false);
                  }}
                 >
                   Apply
                 </button>
             </div>
           </div>
         </div>
       )}
    </div>
  );
}

function GapControl({ selectedBlockId, initialGap }: { selectedBlockId: string, initialGap: string }) {
  const parseGap = (val: string) => parseInt(val.replace(/[^0-9]/g, '')) || 0;
  const [localGap, setLocalGap] = useState(parseGap(initialGap));

  useEffect(() => {
    setLocalGap(parseGap(initialGap));
  }, [selectedBlockId, initialGap]);

  return (
    <div className="mt-4 flex items-center gap-2">
      <label className="text-[10px] text-[var(--text-secondary)] w-8">Gap</label>
      <input 
        type="range" min="0" max="64" step="4"
        value={localGap}
        onChange={(e) => {
          const newVal = parseInt(e.target.value) || 0;
          setLocalGap(newVal);
          useEditorStore.getState().updateBlockTokens(selectedBlockId, { gap: `${newVal}px` }, false);
        }}
        onPointerUp={() => {
          useEditorStore.getState().updateBlockTokens(selectedBlockId, { gap: `${localGap}px` }, true);
        }}
        className="flex-1"
      />
      <span className="text-[10px] w-6 text-right">{localGap}px</span>
    </div>
  );
}

export function RightSidebar() {
  const selectedBlock = useEditorStore(selectSelectedBlock);

  return (
    <div className="p-4 flex flex-col gap-6">
      <div className="text-[var(--text-xs)] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
        Properties
      </div>

      {!selectedBlock ? (
        <div className="py-20 flex flex-col items-center justify-center text-center text-[var(--text-secondary)]">
          <p className="text-xs">Select a block on the canvas to edit its properties</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold capitalize">{selectedBlock.type}</span>
            <span className="text-[10px] font-mono bg-[var(--color-neutral-100)] dark:bg-zinc-800 px-1 rounded truncate max-w-[80px]">{selectedBlock.id}</span>
          </div>
          
          <div className="h-px bg-[var(--surface-border)] my-2" />
          
          <div className="flex flex-col gap-6">
            {/* Layout Section - 컨테이너류 타입에서만 표시 */}
            {(selectedBlock.type === 'section' || selectedBlock.type === 'container') && (
              <div className="border border-[var(--surface-border)] rounded-md p-3 bg-[var(--color-neutral-50)] dark:bg-zinc-800/50">
                <div className="text-xs font-bold mb-3 flex items-center justify-between">
                  Layout
                  <button 
                    onClick={() => {
                      const isRow = selectedBlock.tokens.flexDirection === 'row';
                      useEditorStore.getState().updateBlockTokens(selectedBlock.id, {
                        display: 'flex',
                        flexDirection: isRow ? 'column' : 'row',
                        gridTemplateColumns: undefined
                      });
                    }}
                    className="text-[10px] bg-white dark:bg-zinc-800 border border-[var(--surface-border)] px-1.5 py-0.5 rounded shadow-sm hover:bg-[var(--color-primary)] hover:text-white transition-colors"
                  >
                    {selectedBlock.tokens.flexDirection === 'row' ? 'Row' : 'Column'}
                  </button>
                </div>

                <div className="mt-2 text-[10px] text-[var(--text-secondary)] mb-1">Align Items</div>
                <div className="flex gap-1 bg-white dark:bg-zinc-900 p-1 rounded border border-[var(--surface-border)]">
                   {['flex-start', 'center', 'flex-end', 'stretch'].map((val) => (
                     <button
                       key={val}
                       onClick={() => useEditorStore.getState().updateBlockTokens(selectedBlock.id, { alignItems: val })}
                       className={`p-1.5 flex-1 flex justify-center rounded ${selectedBlock.tokens.alignItems === val ? 'bg-[var(--color-neutral-100)] dark:bg-zinc-700 shadow-inner border border-[var(--surface-border)]' : 'hover:bg-[var(--color-neutral-50)] dark:hover:bg-zinc-800'}`}
                     >
                       <div className="w-3 h-3 bg-current opacity-70" />
                     </button>
                   ))}
                </div>

                {/* Columns (다단 레이아웃) 제어 */}
                <div className="mt-4">
                  <label className="text-[10px] text-[var(--text-secondary)] mb-1 block">Columns (다단 레이아웃)</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map(num => {
                      const isGrid = selectedBlock.tokens.display === 'grid';
                      const isCurrent = (num === 1 && !isGrid) || (isGrid && selectedBlock.tokens.gridTemplateColumns === `repeat(${num}, minmax(0, 1fr))`);
                      
                      return (
                        <button 
                          key={num} 
                          onClick={() => {
                             if (num === 1) {
                               useEditorStore.getState().updateBlockTokens(selectedBlock.id, { 
                                 display: 'flex', flexDirection: 'column', gridTemplateColumns: undefined,
                                 alignItems: 'flex-start'
                               });
                             } else {
                               useEditorStore.getState().updateBlockTokens(selectedBlock.id, { 
                                 display: 'grid', 
                                 gridTemplateColumns: `repeat(${num}, minmax(0, 1fr))`,
                                 alignItems: 'stretch' 
                               });
                             }
                          }} 
                          className={`p-1.5 flex-1 text-[10px] rounded border ${isCurrent ? 'bg-[var(--color-primary)] text-white border-transparent' : 'bg-white dark:bg-zinc-900 border-[var(--surface-border)] hover:bg-[var(--color-neutral-50)] dark:hover:bg-zinc-800'}`}
                        >
                          {num}열
                        </button>
                      );
                    })}
                  </div>
                </div>

                <GapControl selectedBlockId={selectedBlock.id} initialGap={String(selectedBlock.tokens.gap || '0')} />
              </div>
            )}

            {/* Design Tokens & Props Editor */}
            <div className="flex flex-col gap-3">
              {/* 토큰 편집부 */}
              {Object.entries(selectedBlock.tokens).map(([tokenKey, value]) => {
                if (tokenKey === 'gap' || tokenKey === 'display' || tokenKey === 'flexDirection' || tokenKey === 'alignItems' || tokenKey === 'gridTemplateColumns') return null; // 위에서 처리됨

                if (tokenKey.toLowerCase().includes('color') || tokenKey.toLowerCase().includes('background')) {
                  return <ColorFieldOption key={tokenKey} selectedNodeId={selectedBlock.id} tokenKey={tokenKey} initialColor={String(value)} />;
                }

                if (['padding', 'margin', 'fontSize', 'borderRadius'].includes(tokenKey)) {
                  return (
                    <div key={tokenKey} className="flex flex-col gap-1">
                      <label className="text-[10px] font-medium text-[var(--text-secondary)]">{tokenKey}</label>
                      <select 
                        value={String(value)} 
                        onChange={(e) => useEditorStore.getState().updateBlockTokens(selectedBlock.id, { [tokenKey]: e.target.value })}
                        className="w-full text-xs px-2 py-1.5 border border-[var(--surface-border)] rounded bg-transparent focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]"
                      >
                        {/* 기본 var 지원 외 커스텀 입력도 있을 수 있게 option 구성 */}
                        <option value={String(value)}>{String(value)}</option>
                        <option value="var(--space-2)">1/2x (8px)</option>
                        <option value="var(--space-4)">1x (16px)</option>
                        <option value="var(--space-8)">2x (32px)</option>
                        <option value="0px">0px</option>
                      </select>
                    </div>
                  );
                }

                return (
                  <div key={tokenKey} className="flex flex-col gap-1">
                    <label className="text-[10px] font-medium text-[var(--text-secondary)]">{tokenKey}</label>
                    <input
                      type="text"
                      value={String(value)}
                      onChange={(e) => {
                        useEditorStore.getState().updateBlockTokens(selectedBlock.id, {
                          [tokenKey]: e.target.value
                        });
                      }}
                      className="w-full text-xs px-2 py-1.5 border border-[var(--surface-border)] rounded bg-transparent focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]"
                    />
                  </div>
                );
              })}

              {/* 속성 편집부 */}
              <div className="h-px bg-[var(--surface-border)] my-2" />
              <div className="text-[var(--text-xs)] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                Props
              </div>
              {Object.entries(selectedBlock.props).map(([propKey, value]) => {
                // Props가 객체인 경우는 배제 (단순 문자열/숫자 지원을 위함)
                if (typeof value === 'object') return null;
                
                if (propKey === 'content' && selectedBlock.type === 'svg') {
                  return (
                    <div key={propKey} className="flex flex-col gap-1">
                      <label className="text-[10px] font-medium text-[var(--text-secondary)]">SVG Code</label>
                      <textarea
                        value={String(value)}
                        rows={6}
                        onChange={(e) => {
                          useEditorStore.getState().updateBlockProps(selectedBlock.id, {
                            [propKey]: e.target.value
                          });
                        }}
                        className="w-full text-[10px] font-mono px-2 py-1.5 border border-[var(--surface-border)] rounded bg-transparent focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]"
                      />
                    </div>
                  );
                }

                return (
                  <div key={propKey} className="flex flex-col gap-1">
                    <label className="text-[10px] font-medium text-[var(--text-secondary)]">{propKey}</label>
                    <input
                      type="text"
                      value={String(value)}
                      onChange={(e) => {
                        useEditorStore.getState().updateBlockProps(selectedBlock.id, {
                          [propKey]: e.target.value
                        });
                      }}
                      className="w-full text-xs px-2 py-1.5 border border-[var(--surface-border)] rounded bg-transparent focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
