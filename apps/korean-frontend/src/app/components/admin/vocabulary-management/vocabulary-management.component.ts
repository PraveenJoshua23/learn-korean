import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormArray,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Vocabulary } from '../../../models/vocabulary.model';
import { AdminService } from '../../../services/admin.service';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-vocabulary-management',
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
                class="p-2 text-gray-400 hover:text-gray-600"
              >
                ←
              </button>
              <h1 class="text-3xl font-bold text-gray-900">
                Vocabulary Management
              </h1>
            </div>
            <button
              (click)="openAddModal()"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              + Add Vocabulary
            </button>
          </div>
        </div>
      </header>

      <!-- Filters and Search -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="bg-white rounded-lg shadow p-6 mb-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2"
                >Search</label
              >
              <input
                type="text"
                [(ngModel)]="searchTerm"
                (input)="onSearch()"
                placeholder="Search vocabulary..."
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2"
                >Category</label
              >
              <select
                [(ngModel)]="selectedCategory"
                (change)="onFilterChange()"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                <option
                  *ngFor="let category of categories()"
                  [value]="category"
                >
                  {{ category }}
                </option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2"
                >Difficulty</label
              >
              <select
                [(ngModel)]="selectedDifficulty"
                (change)="onFilterChange()"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div class="flex items-end">
              <button
                (click)="resetFilters()"
                class="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <!-- Vocabulary List -->
        <div class="bg-white rounded-lg shadow">
          <div class="px-6 py-4 border-b border-gray-200">
            <div class="flex justify-between items-center">
              <h3 class="text-lg font-semibold text-gray-900">
                Vocabulary List ({{ filteredVocabulary().length }})
              </h3>
              <div class="flex items-center space-x-2">
                <span class="text-sm text-gray-500">Drag to reorder</span>
                <button
                  (click)="saveOrder()"
                  [disabled]="!hasOrderChanged"
                  class="px-3 py-1 text-sm bg-green-600 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Save Order
                </button>
              </div>
            </div>
          </div>

          <div class="divide-y divide-gray-200">
            <div
              *ngFor="
                let vocab of filteredVocabulary();
                let i = index;
                trackBy: trackByFn
              "
              class="p-6 hover:bg-gray-50 transition-colors cursor-move"
              draggable="true"
              (dragstart)="onDragStart($event, i)"
              (dragover)="onDragOver($event)"
              (drop)="onDrop($event, i)"
            >
              <div class="flex items-center justify-between">
                <div class="flex-1">
                  <div class="flex items-center space-x-4">
                    <div class="text-gray-400">⋮⋮</div>
                    <div *ngIf="vocab.image_url" class="flex-shrink-0">
                      <img
                        [src]="vocab.image_url"
                        [alt]="vocab.korean"
                        class="w-14 h-14 object-cover rounded-lg border border-gray-200"
                        (error)="$event.target.style.display = 'none'"
                      />
                    </div>
                    <div>
                      <div class="flex items-center space-x-4">
                        <span class="text-2xl font-bold text-gray-900">{{
                          vocab.korean
                        }}</span>
                        <span class="text-gray-600">{{
                          vocab.pronunciation
                        }}</span>
                      </div>
                      <div class="text-lg text-gray-700 mt-1">
                        {{ vocab.english }}
                      </div>
                      <div class="flex items-center space-x-4 mt-2">
                        <span
                          class="inline-flex px-2 py-1 text-xs font-medium rounded-full"
                          [ngClass]="{
                            'bg-green-100 text-green-800':
                              vocab.difficulty_level === 'beginner',
                            'bg-yellow-100 text-yellow-800':
                              vocab.difficulty_level === 'intermediate',
                            'bg-red-100 text-red-800':
                              vocab.difficulty_level === 'advanced',
                          }"
                        >
                          {{ vocab.difficulty_level }}
                        </span>
                        <span
                          class="inline-flex px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full"
                        >
                          {{ vocab.category }}
                        </span>
                      </div>
                      <div *ngIf="vocab.examples.length > 0" class="mt-2">
                        <div class="text-sm text-gray-600">
                          <strong>Examples:</strong>
                          {{ vocab.examples.join(', ') }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="flex items-center space-x-2">
                  <button
                    (click)="editVocabulary(vocab)"
                    class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    ✏️
                  </button>
                  <button
                    (click)="deleteVocabulary(vocab.id)"
                    class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>

            <div
              *ngIf="filteredVocabulary().length === 0"
              class="p-12 text-center text-gray-500"
            >
              No vocabulary found matching your criteria.
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div
      *ngIf="showModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div
        class="bg-white rounded-lg shadow-xl max-w-2xl w-full m-4 max-h-[90vh] overflow-y-auto"
      >
        <div class="px-6 py-4 border-b border-gray-200">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-semibold text-gray-900">
              {{ editingVocab ? 'Edit' : 'Add' }} Vocabulary
            </h3>
            <button
              (click)="closeModal()"
              class="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>

        <form
          [formGroup]="vocabularyForm"
          (ngSubmit)="saveVocabulary()"
          class="p-6"
        >
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2"
                >Korean *</label
              >
              <input
                type="text"
                formControlName="korean"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="한국어"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2"
                >English *</label
              >
              <input
                type="text"
                formControlName="english"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="English translation"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2"
                >Pronunciation</label
              >
              <input
                type="text"
                formControlName="pronunciation"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="hanguk-eo"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2"
                >Category *</label
              >
              <select
                formControlName="category"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select category</option>
                <option
                  *ngFor="let category of categories()"
                  [value]="category"
                >
                  {{ category }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2"
                >Difficulty Level *</label
              >
              <select
                formControlName="difficulty_level"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select difficulty</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div class="mt-4">
            <label class="block text-sm font-medium text-gray-700 mb-2"
              >Image URL</label
            >
            <div class="flex items-center space-x-3">
              <input
                type="url"
                formControlName="image_url"
                class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://cdn.example.com/image.jpg"
              />
              <div
                *ngIf="vocabularyForm.get('image_url')?.value"
                class="flex-shrink-0"
              >
                <img
                  [src]="vocabularyForm.get('image_url')?.value"
                  alt="Preview"
                  class="w-12 h-12 object-cover rounded-lg border border-gray-200"
                  (error)="$event.target.style.display = 'none'"
                />
              </div>
            </div>
          </div>

          <div class="mt-4">
            <label class="block text-sm font-medium text-gray-700 mb-2"
              >Examples</label
            >
            <div formArrayName="examples" class="space-y-2">
              <div
                *ngFor="let example of examplesArray.controls; let i = index"
                class="flex items-center space-x-2"
              >
                <input
                  type="text"
                  [formControlName]="i"
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Example sentence"
                />
                <button
                  type="button"
                  (click)="removeExample(i)"
                  class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  🗑️
                </button>
              </div>
            </div>
            <button
              type="button"
              (click)="addExample()"
              class="mt-2 px-3 py-1 text-sm text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors"
            >
              + Add Example
            </button>
          </div>

          <div class="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              (click)="closeModal()"
              class="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="vocabularyForm.invalid"
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {{ editingVocab ? 'Update' : 'Add' }} Vocabulary
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class VocabularyManagementComponent implements OnInit {
  vocabularyList = signal<Vocabulary[]>([]);
  filteredVocabulary = signal<Vocabulary[]>([]);

  searchTerm = '';
  selectedCategory = '';
  selectedDifficulty = '';
  showModal = false;
  editingVocab: Vocabulary | null = null;
  hasOrderChanged = false;
  draggedIndex: number | null = null;

  categories = signal<string[]>([]);

  // Difficulty level mapping
  private difficultyMap = {
    '1': 'beginner',
    '2': 'intermediate',
    '3': 'advanced',
    beginner: 'beginner',
    intermediate: 'intermediate',
    advanced: 'advanced',
  };

  private reverseDifficultyMap = {
    beginner: '1',
    intermediate: '2',
    advanced: '3',
  };

  vocabularyForm: FormGroup;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private adminService: AdminService,
    private apiService: ApiService,
  ) {
    this.vocabularyForm = this.fb.group({
      korean: ['', Validators.required],
      english: ['', Validators.required],
      pronunciation: [''],
      image_url: [''],
      category: ['', Validators.required],
      difficulty_level: ['', Validators.required],
      examples: this.fb.array([]),
    });
  }

  ngOnInit() {
    this.loadVocabulary();
    this.loadCategories();
  }

  get examplesArray() {
    return this.vocabularyForm.get('examples') as FormArray;
  }

  // Helper method to get display difficulty level
  getDisplayDifficulty(
    level: string,
  ): 'beginner' | 'intermediate' | 'advanced' {
    const mappedLevel =
      this.difficultyMap[level as keyof typeof this.difficultyMap];
    if (
      mappedLevel === 'beginner' ||
      mappedLevel === 'intermediate' ||
      mappedLevel === 'advanced'
    ) {
      return mappedLevel;
    }
    // Default fallback
    return 'beginner';
  }

  // Helper method to get numeric difficulty level for backend
  getNumericDifficulty(level: string): string {
    return (
      this.reverseDifficultyMap[
        level as keyof typeof this.reverseDifficultyMap
      ] || level
    );
  }

  loadVocabulary() {
    this.apiService.getVocabulary({ limit: 1000 }).subscribe({
      next: (response) => {
        // Normalize difficulty levels from numeric to string format
        const normalizedItems: Vocabulary[] = response.items.map((item) => ({
          ...item,
          difficulty_level: this.getDisplayDifficulty(item.difficulty_level) as
            | 'beginner'
            | 'intermediate'
            | 'advanced',
        }));
        this.vocabularyList.set(normalizedItems);
        this.applyFilters();
        // If categories are empty, extract them from vocabulary as backup
        if (this.categories().length === 0) {
          this.extractCategoriesFromVocabulary();
        }
      },
      error: (error) => {
        console.error('Error loading vocabulary:', error);
        // Show error message to user
        alert('Failed to load vocabulary. Please try again.');
      },
    });
  }

  loadCategories() {
    this.apiService.getVocabularyCategories().subscribe({
      next: (categories) => {
        // Extract unique category IDs from the API response
        const categoryIds = categories.map((cat) => cat.id).sort();
        this.categories.set(categoryIds);
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        // Fallback to extracting categories from loaded vocabulary
        this.extractCategoriesFromVocabulary();
      },
    });
  }

  private extractCategoriesFromVocabulary() {
    const vocabularyItems = this.vocabularyList();
    const uniqueCategories = [
      ...new Set(vocabularyItems.map((vocab) => vocab.category)),
    ].sort();
    this.categories.set(uniqueCategories);
  }

  onSearch() {
    this.applyFilters();
  }

  onFilterChange() {
    this.applyFilters();
  }

  applyFilters() {
    let filtered = this.vocabularyList();

    if (this.searchTerm) {
      filtered = filtered.filter(
        (vocab) =>
          vocab.korean.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
          vocab.english.toLowerCase().includes(this.searchTerm.toLowerCase()),
      );
    }

    if (this.selectedCategory) {
      filtered = filtered.filter(
        (vocab) => vocab.category === this.selectedCategory,
      );
    }

    if (this.selectedDifficulty) {
      filtered = filtered.filter(
        (vocab) => vocab.difficulty_level === this.selectedDifficulty,
      );
    }

    this.filteredVocabulary.set(filtered);
  }

  resetFilters() {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.selectedDifficulty = '';
    this.filteredVocabulary.set(this.vocabularyList());
  }

  openAddModal() {
    this.editingVocab = null;
    this.resetForm();
    this.showModal = true;
  }

  editVocabulary(vocab: Vocabulary) {
    this.editingVocab = vocab;
    this.populateForm(vocab);
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingVocab = null;
    this.resetForm();
  }

  resetForm() {
    this.vocabularyForm.reset();
    this.examplesArray.clear();
  }

  populateForm(vocab: Vocabulary) {
    this.vocabularyForm.patchValue({
      korean: vocab.korean,
      english: vocab.english,
      pronunciation: vocab.pronunciation,
      image_url: vocab.image_url || '',
      category: vocab.category,
      difficulty_level: vocab.difficulty_level,
    });

    this.examplesArray.clear();
    vocab.examples.forEach((example) => {
      this.examplesArray.push(this.fb.control(example));
    });
  }

  addExample() {
    this.examplesArray.push(this.fb.control(''));
  }

  removeExample(index: number) {
    this.examplesArray.removeAt(index);
  }

  saveVocabulary() {
    if (this.vocabularyForm.valid) {
      const formValue = this.vocabularyForm.value;
      const vocabularyData = {
        korean: formValue.korean,
        english: formValue.english,
        pronunciation: formValue.pronunciation || '',
        examples: formValue.examples.filter((ex: string) => ex.trim() !== ''),
        image_url: formValue.image_url || '',
        difficulty_level: formValue.difficulty_level,
        category: formValue.category,
      };

      if (this.editingVocab) {
        // Update existing vocabulary
        this.adminService
          .updateVocabulary(this.editingVocab.id, vocabularyData)
          .subscribe({
            next: (updated) => {
              const list = this.vocabularyList().map((v) =>
                v.id === this.editingVocab!.id ? updated : v,
              );
              this.vocabularyList.set(list);
              this.applyFilters();
              this.closeModal();
            },
            error: (error) => {
              console.error('Error updating vocabulary:', error);
              alert('Failed to update vocabulary. Please try again.');
            },
          });
      } else {
        // Add new vocabulary
        this.adminService.createVocabulary(vocabularyData).subscribe({
          next: (created) => {
            this.vocabularyList.set([...this.vocabularyList(), created]);
            this.applyFilters();
            this.closeModal();
          },
          error: (error) => {
            console.error('Error creating vocabulary:', error);
            alert('Failed to create vocabulary. Please try again.');
          },
        });
      }
    }
  }

  deleteVocabulary(id: number) {
    if (confirm('Are you sure you want to delete this vocabulary item?')) {
      this.adminService.deleteVocabulary(id).subscribe({
        next: () => {
          const updated = this.vocabularyList().filter((v) => v.id !== id);
          this.vocabularyList.set(updated);
          this.applyFilters();
        },
        error: (error) => {
          console.error('Error deleting vocabulary:', error);
          alert('Failed to delete vocabulary. Please try again.');
        },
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
      const items = [...this.filteredVocabulary()];
      const draggedItem = items[this.draggedIndex];

      items.splice(this.draggedIndex, 1);
      items.splice(dropIndex, 0, draggedItem);

      this.filteredVocabulary.set(items);
      this.hasOrderChanged = true;
    }

    this.draggedIndex = null;
  }

  saveOrder() {
    // Save the new order to the backend
    console.log(
      'Saving new order:',
      this.filteredVocabulary().map((v) => v.id),
    );
    this.hasOrderChanged = false;
  }

  trackByFn(_index: number, item: Vocabulary) {
    return item.id;
  }

  goBack() {
    this.router.navigate(['/admin']);
  }
}
