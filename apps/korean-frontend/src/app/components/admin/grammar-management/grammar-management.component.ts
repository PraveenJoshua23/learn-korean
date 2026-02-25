import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { Grammar } from '../../../models/grammar.model';
import { AdminService } from '../../../services/admin.service';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-grammar-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <header class="bg-white shadow-sm border-b">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center py-6">
            <div class="flex items-center space-x-4">
              <button 
                (click)="goBack()"
                class="p-2 text-gray-400 hover:text-gray-600">
                ←
              </button>
              <h1 class="text-3xl font-bold text-gray-900">Grammar Management</h1>
            </div>
            <button 
              (click)="openAddModal()"
              class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              + Add Grammar Rule
            </button>
          </div>
        </div>
      </header>

      <!-- Filters -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="bg-white rounded-lg shadow p-6 mb-6">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <input 
                type="text" 
                [(ngModel)]="searchTerm"
                (input)="onSearch()"
                placeholder="Search grammar rules..."
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select 
                [(ngModel)]="selectedCategory"
                (change)="onFilterChange()"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500">
                <option value="">All Categories</option>
                <option value="particles">Particles</option>
                <option value="verb_conjugation">Verb Conjugation</option>
                <option value="sentence_structure">Sentence Structure</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
              <select 
                [(ngModel)]="selectedDifficulty"
                (change)="onFilterChange()"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500">
                <option value="">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Grammar List -->
        <div class="bg-white rounded-lg shadow">
          <div class="px-6 py-4 border-b border-gray-200">
            <div class="flex justify-between items-center">
              <h3 class="text-lg font-semibold text-gray-900">
                Grammar Rules ({{filteredGrammar().length}})
              </h3>
              <div class="flex items-center space-x-2">
                <span class="text-sm text-gray-500">Drag to reorder</span>
                <button 
                  (click)="saveOrder()"
                  [disabled]="!hasOrderChanged"
                  class="px-3 py-1 text-sm bg-green-600 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed">
                  Save Order
                </button>
              </div>
            </div>
          </div>
          
          <div class="divide-y divide-gray-200">
            <div 
              *ngFor="let grammar of filteredGrammar(); let i = index; trackBy: trackByFn"
              class="p-6 hover:bg-gray-50 transition-colors cursor-move"
              draggable="true"
              (dragstart)="onDragStart($event, i)"
              (dragover)="onDragOver($event)"
              (drop)="onDrop($event, i)">
              
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <div class="flex items-start space-x-4">
                    <div class="text-gray-400 mt-1">⋮⋮</div>
                    <div class="flex-1">
                      <h4 class="text-xl font-bold text-gray-900 mb-2">{{grammar.title}}</h4>
                      
                      <div class="flex items-center space-x-4 mb-3">
                        <span class="inline-flex px-2 py-1 text-xs font-medium rounded-full"
                              [ngClass]="{
                                'bg-green-100 text-green-800': getDifficultyLabel(grammar.difficulty_level) === 'beginner',
                                'bg-yellow-100 text-yellow-800': getDifficultyLabel(grammar.difficulty_level) === 'intermediate',
                                'bg-red-100 text-red-800': getDifficultyLabel(grammar.difficulty_level) === 'advanced'
                              }">
                          {{getDifficultyLabel(grammar.difficulty_level)}}
                        </span>
                        <span class="inline-flex px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">
                          {{getCategoryLabel(grammar.category)}}
                        </span>
                      </div>
                      
                      <div class="text-gray-700 mb-3">
                        <p class="leading-relaxed">{{grammar.explanation}}</p>
                      </div>
                      
                      <div *ngIf="grammar.examples.length > 0">
                        <h5 class="text-sm font-semibold text-gray-900 mb-2">Examples:</h5>
                        <ul class="space-y-1">
                          <li *ngFor="let example of grammar.examples" class="text-sm text-gray-600">
                            • {{example}}
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="flex items-center space-x-2">
                  <button 
                    (click)="editGrammar(grammar)"
                    class="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                    ✏️
                  </button>
                  <button 
                    (click)="deleteGrammar(grammar.id)"
                    class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    🗑️
                  </button>
                </div>
              </div>
            </div>
            
            <div *ngIf="filteredGrammar().length === 0" class="p-12 text-center text-gray-500">
              No grammar rules found matching your criteria.
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div *ngIf="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full m-4 max-h-[90vh] overflow-y-auto">
        <div class="px-6 py-4 border-b border-gray-200">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-semibold text-gray-900">
              {{editingGrammar ? 'Edit' : 'Add'}} Grammar Rule
            </h3>
            <button 
              (click)="closeModal()"
              class="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>
        </div>
        
        <form [formGroup]="grammarForm" (ngSubmit)="saveGrammar()" class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-2">Title *</label>
              <input 
                type="text" 
                formControlName="title"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., Subject Marking Particle 은/는">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Category *</label>
              <select 
                formControlName="category"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500">
                <option value="">Select category</option>
                <option value="particles">Particles</option>
                <option value="verb_conjugation">Verb Conjugation</option>
                <option value="sentence_structure">Sentence Structure</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Difficulty Level *</label>
              <select 
                formControlName="difficulty_level"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500">
                <option value="">Select difficulty</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
          
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">Explanation *</label>
            <textarea 
              formControlName="explanation"
              rows="4"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Provide a detailed explanation of this grammar rule..."></textarea>
          </div>
          
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">Examples</label>
            <div formArrayName="examples" class="space-y-2">
              <div *ngFor="let example of examplesArray.controls; let i = index" class="flex items-center space-x-2">
                <input 
                  type="text" 
                  [formControlName]="i"
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Example sentence in Korean with English translation">
                <button 
                  type="button"
                  (click)="removeExample(i)"
                  class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  🗑️
                </button>
              </div>
            </div>
            <button 
              type="button"
              (click)="addExample()"
              class="mt-2 px-3 py-1 text-sm text-green-600 border border-green-600 rounded-md hover:bg-green-50 transition-colors">
              + Add Example
            </button>
          </div>
          
          <div class="flex justify-end space-x-3">
            <button 
              type="button"
              (click)="closeModal()"
              class="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button 
              type="submit"
              [disabled]="grammarForm.invalid"
              class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
              {{editingGrammar ? 'Update' : 'Add'}} Grammar Rule
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class GrammarManagementComponent implements OnInit {
  grammarList = signal<Grammar[]>([]);
  filteredGrammar = signal<Grammar[]>([]);
  
  searchTerm = '';
  selectedCategory = '';
  selectedDifficulty = '';
  showModal = false;
  editingGrammar: Grammar | null = null;
  hasOrderChanged = false;
  draggedIndex: number | null = null;

  grammarForm: FormGroup;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private adminService: AdminService,
    private apiService: ApiService
  ) {
    this.grammarForm = this.fb.group({
      title: ['', Validators.required],
      explanation: ['', Validators.required],
      category: ['', Validators.required],
      difficulty_level: ['', Validators.required],
      examples: this.fb.array([])
    });
  }

  ngOnInit() {
    this.loadGrammar();
  }

  get examplesArray() {
    return this.grammarForm.get('examples') as FormArray;
  }

  loadGrammar() {
    this.apiService.getGrammar().subscribe({
      next: (response) => {
        this.grammarList.set(response);
        this.applyFilters();
      },
      error: (error) => {
        console.error('Error loading grammar:', error);
        alert('Failed to load grammar. Please try again.');
      }
    });
  }

  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      'particles': 'Particles',
      'verb_conjugation': 'Verb Conjugation',
      'sentence_structure': 'Sentence Structure'
    };
    return labels[category] || category;
  }

  getDifficultyLabel(difficulty: string | number): string {
    const labels: { [key: string]: string } = {
      '1': 'beginner',
      '2': 'intermediate', 
      '3': 'advanced',
      'beginner': 'beginner',
      'intermediate': 'intermediate',
      'advanced': 'advanced'
    };
    return labels[difficulty.toString()] || difficulty.toString();
  }

  onSearch() {
    this.applyFilters();
  }

  onFilterChange() {
    this.applyFilters();
  }

  applyFilters() {
    let filtered = this.grammarList();

    if (this.searchTerm) {
      filtered = filtered.filter(grammar => 
        grammar.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        grammar.explanation.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    if (this.selectedCategory) {
      filtered = filtered.filter(grammar => grammar.category === this.selectedCategory);
    }

    if (this.selectedDifficulty) {
      filtered = filtered.filter(grammar => this.getDifficultyLabel(grammar.difficulty_level) === this.selectedDifficulty);
    }

    this.filteredGrammar.set(filtered);
  }

  openAddModal() {
    this.editingGrammar = null;
    this.resetForm();
    this.showModal = true;
  }

  editGrammar(grammar: Grammar) {
    this.editingGrammar = grammar;
    this.populateForm(grammar);
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingGrammar = null;
    this.resetForm();
  }

  resetForm() {
    this.grammarForm.reset();
    this.examplesArray.clear();
  }

  populateForm(grammar: Grammar) {
    this.grammarForm.patchValue({
      title: grammar.title,
      explanation: grammar.explanation,
      category: grammar.category,
      difficulty_level: this.getDifficultyLabel(grammar.difficulty_level)
    });

    this.examplesArray.clear();
    grammar.examples.forEach(example => {
      this.examplesArray.push(this.fb.control(example));
    });
  }

  addExample() {
    this.examplesArray.push(this.fb.control(''));
  }

  removeExample(index: number) {
    this.examplesArray.removeAt(index);
  }

  saveGrammar() {
    if (this.grammarForm.valid) {
      const formValue = this.grammarForm.value;
      const grammarData = {
        title: formValue.title,
        explanation: formValue.explanation,
        examples: formValue.examples.filter((ex: string) => ex.trim() !== ''),
        category: formValue.category,
        difficulty_level: formValue.difficulty_level
      };

      if (this.editingGrammar) {
        // Update existing grammar
        this.adminService.updateGrammar(this.editingGrammar.id, grammarData).subscribe({
          next: (updated) => {
            const list = this.grammarList().map(g => 
              g.id === this.editingGrammar!.id ? updated : g
            );
            this.grammarList.set(list);
            this.applyFilters();
            this.closeModal();
          },
          error: (error) => {
            console.error('Error updating grammar:', error);
            alert('Failed to update grammar. Please try again.');
          }
        });
      } else {
        // Add new grammar
        this.adminService.createGrammar(grammarData).subscribe({
          next: (created) => {
            this.grammarList.set([...this.grammarList(), created]);
            this.applyFilters();
            this.closeModal();
          },
          error: (error) => {
            console.error('Error creating grammar:', error);
            alert('Failed to create grammar. Please try again.');
          }
        });
      }
    }
  }

  deleteGrammar(id: number) {
    if (confirm('Are you sure you want to delete this grammar rule?')) {
      this.adminService.deleteGrammar(id).subscribe({
        next: () => {
          const updated = this.grammarList().filter(g => g.id !== id);
          this.grammarList.set(updated);
          this.applyFilters();
        },
        error: (error) => {
          console.error('Error deleting grammar:', error);
          alert('Failed to delete grammar. Please try again.');
        }
      });
    }
  }

  onDragStart(event: DragEvent, index: number) {
    this.draggedIndex = index;
    event.dataTransfer?.setData('text/plain', '');
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  onDrop(event: DragEvent, dropIndex: number) {
    event.preventDefault();
    
    if (this.draggedIndex !== null && this.draggedIndex !== dropIndex) {
      const items = [...this.filteredGrammar()];
      const draggedItem = items[this.draggedIndex];
      
      items.splice(this.draggedIndex, 1);
      items.splice(dropIndex, 0, draggedItem);
      
      this.filteredGrammar.set(items);
      this.hasOrderChanged = true;
    }
    
    this.draggedIndex = null;
  }

  saveOrder() {
    // Save the new order to the backend
    console.log('Saving new order:', this.filteredGrammar().map(g => g.id));
    this.hasOrderChanged = false;
  }

  trackByFn(index: number, item: Grammar) {
    return item.id;
  }

  goBack() {
    this.router.navigate(['/admin']);
  }
}