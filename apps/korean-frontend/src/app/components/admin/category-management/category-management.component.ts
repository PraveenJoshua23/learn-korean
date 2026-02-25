import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService, Category } from '../../../services/admin.service';


@Component({
  selector: 'app-category-management',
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
              <h1 class="text-3xl font-bold text-gray-900">Category Management</h1>
            </div>
            <button 
              (click)="openAddModal()"
              class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
              + Add Category
            </button>
          </div>
        </div>
      </header>

      <!-- Filter Tabs -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="flex space-x-1 mb-6">
          <button 
            (click)="selectedTab = 'all'"
            [class]="selectedTab === 'all' ? 'bg-purple-600 text-white' : 'bg-white text-gray-700 hover:text-gray-900'"
            class="px-4 py-2 rounded-lg font-medium transition-colors">
            All Categories ({{allCategories().length}})
          </button>
          <button 
            (click)="selectedTab = 'vocabulary'"
            [class]="selectedTab === 'vocabulary' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:text-gray-900'"
            class="px-4 py-2 rounded-lg font-medium transition-colors">
            Vocabulary ({{vocabularyCategories().length}})
          </button>
          <button 
            (click)="selectedTab = 'grammar'"
            [class]="selectedTab === 'grammar' ? 'bg-green-600 text-white' : 'bg-white text-gray-700 hover:text-gray-900'"
            class="px-4 py-2 rounded-lg font-medium transition-colors">
            Grammar ({{grammarCategories().length}})
          </button>
        </div>

        <!-- Categories Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div 
            *ngFor="let category of filteredCategories(); let i = index; trackBy: trackByFn"
            class="bg-white rounded-lg shadow hover:shadow-md transition-shadow cursor-move"
            draggable="true"
            (dragstart)="onDragStart($event, i)"
            (dragover)="onDragOver($event)"
            (drop)="onDrop($event, i)">
            
            <div class="p-6">
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center space-x-3">
                  <div class="text-gray-400">⋮⋮</div>
                  <div 
                    class="w-4 h-4 rounded-full"
                    [style.background-color]="category.color">
                  </div>
                  <span class="inline-flex px-2 py-1 text-xs font-medium rounded-full"
                        [ngClass]="{
                          'bg-blue-100 text-blue-800': category.type === 'vocabulary',
                          'bg-green-100 text-green-800': category.type === 'grammar'
                        }">
                    {{category.type}}
                  </span>
                </div>
                <div class="flex items-center space-x-1">
                  <button 
                    (click)="editCategory(category)"
                    class="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                    ✏️
                  </button>
                  <button 
                    (click)="deleteCategory(category.id)"
                    class="p-1 text-gray-400 hover:text-red-600 transition-colors">
                    🗑️
                  </button>
                </div>
              </div>
              
              <h3 class="text-lg font-semibold text-gray-900 mb-2">{{category.name}}</h3>
              <p class="text-gray-600 text-sm mb-4">{{category.description}}</p>
              
              <div class="flex justify-between items-center text-xs text-gray-500">
                <span>Order: {{category.order}}</span>
                <span>{{getUsageCount(category.id)}} items</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Save Order Button -->
        <div *ngIf="hasOrderChanged" class="mt-6 text-center">
          <button 
            (click)="saveOrder()"
            class="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            Save New Order
          </button>
        </div>

        <!-- Empty State -->
        <div *ngIf="filteredCategories().length === 0" class="text-center py-12">
          <div class="text-6xl text-gray-300 mb-4">🏷️</div>
          <h3 class="text-lg font-medium text-gray-900 mb-2">No categories found</h3>
          <p class="text-gray-500 mb-6">Create your first category to start organizing content.</p>
          <button 
            (click)="openAddModal()"
            class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            + Add Category
          </button>
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div *ngIf="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full m-4">
        <div class="px-6 py-4 border-b border-gray-200">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-semibold text-gray-900">
              {{editingCategory ? 'Edit' : 'Add'}} Category
            </h3>
            <button 
              (click)="closeModal()"
              class="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>
        </div>
        
        <form [formGroup]="categoryForm" (ngSubmit)="saveCategory()" class="p-6">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Name *</label>
              <input 
                type="text" 
                formControlName="name"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Category name">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea 
                formControlName="description"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Brief description of this category"></textarea>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Type *</label>
              <select 
                formControlName="type"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500">
                <option value="">Select type</option>
                <option value="vocabulary">Vocabulary</option>
                <option value="grammar">Grammar</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Color</label>
              <div class="flex space-x-2">
                <div *ngFor="let color of predefinedColors" class="relative">
                  <input 
                    type="radio" 
                    [value]="color"
                    formControlName="color"
                    [id]="'color-' + color"
                    class="sr-only">
                  <label 
                    [for]="'color-' + color"
                    [style.background-color]="color"
                    class="w-8 h-8 rounded-full cursor-pointer border-2 border-transparent hover:border-gray-300 transition-colors"
                    [class.ring-2]="categoryForm.get('color')?.value === color"
                    [class.ring-purple-500]="categoryForm.get('color')?.value === color">
                  </label>
                </div>
              </div>
            </div>
          </div>
          
          <div class="flex justify-end space-x-3 mt-6">
            <button 
              type="button"
              (click)="closeModal()"
              class="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button 
              type="submit"
              [disabled]="categoryForm.invalid"
              class="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
              {{editingCategory ? 'Update' : 'Add'}} Category
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Reassignment Modal -->
    <div *ngIf="showReassignModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full m-4">
        <div class="px-6 py-4 border-b border-gray-200">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-semibold text-gray-900">
              Delete Category with Content
            </h3>
            <button 
              (click)="closeReassignModal()"
              class="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>
        </div>
        
        <div class="p-6">
          <div class="mb-4">
            <div class="flex items-center mb-3">
              <div class="text-yellow-500 text-2xl mr-3">⚠️</div>
              <div>
                <h4 class="font-medium text-gray-900">Category "{{deletingCategory?.name}}" has content</h4>
                <p class="text-sm text-gray-600">{{categoryUsage?.total_count}} items will be affected</p>
              </div>
            </div>
            
            <div class="bg-gray-50 rounded-lg p-3 text-sm">
              <div class="flex justify-between">
                <span>Vocabulary items:</span>
                <span class="font-medium">{{categoryUsage?.vocabulary_count || 0}}</span>
              </div>
              <div class="flex justify-between">
                <span>Grammar items:</span>
                <span class="font-medium">{{categoryUsage?.grammar_count || 0}}</span>
              </div>
            </div>
          </div>

          <div class="mb-6">
            <h5 class="font-medium text-gray-900 mb-3">Choose an option:</h5>
            
            <!-- Reassign Option -->
            <div class="space-y-3">
              <div class="border border-gray-200 rounded-lg p-3">
                <h6 class="font-medium text-green-700 mb-2">✅ Recommended: Reassign Content</h6>
                <p class="text-sm text-gray-600 mb-3">Move all content to another category before deletion</p>
                
                <div *ngIf="getAvailableTargetCategories().length > 0">
                  <label class="block text-sm font-medium text-gray-700 mb-2">Move content to:</label>
                  <select 
                    #targetCategory
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500">
                    <option value="">Select target category</option>
                    <option *ngFor="let cat of getAvailableTargetCategories()" [value]="cat.id">
                      {{cat.name}} ({{cat.type}})
                    </option>
                  </select>
                  <button 
                    (click)="reassignAndDelete(+targetCategory.value)"
                    [disabled]="!targetCategory.value"
                    class="w-full mt-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
                    Reassign and Delete Category
                  </button>
                </div>
                
                <div *ngIf="getAvailableTargetCategories().length === 0" class="text-sm text-gray-500">
                  No other {{deletingCategory?.type}} categories available for reassignment.
                </div>
              </div>

              <!-- Force Delete Option -->
              <div class="border border-red-200 rounded-lg p-3">
                <h6 class="font-medium text-red-700 mb-2">⚠️ Force Delete</h6>
                <p class="text-sm text-gray-600 mb-3">Delete category and leave content orphaned (not recommended)</p>
                <button 
                  (click)="forceDelete()"
                  class="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors">
                  Force Delete (Dangerous)
                </button>
              </div>
            </div>
          </div>
          
          <div class="flex justify-end">
            <button 
              (click)="closeReassignModal()"
              class="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CategoryManagementComponent implements OnInit {
  categories = signal<Category[]>([]);
  selectedTab: 'all' | 'vocabulary' | 'grammar' = 'all';
  showModal = false;
  showReassignModal = false;
  editingCategory: Category | null = null;
  deletingCategory: Category | null = null;
  categoryUsage: any = null;
  hasOrderChanged = false;
  draggedIndex: number | null = null;

  predefinedColors = [
    '#3B82F6', // Blue
    '#10B981', // Green
    '#F59E0B', // Yellow
    '#EF4444', // Red
    '#8B5CF6', // Purple
    '#06B6D4', // Cyan
    '#F97316', // Orange
    '#84CC16', // Lime
    '#EC4899', // Pink
    '#6B7280'  // Gray
  ];

  categoryForm: FormGroup;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private adminService: AdminService
  ) {
    this.categoryForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      type: ['', Validators.required],
      color: [this.predefinedColors[0], Validators.required]
    });
  }

  ngOnInit() {
    this.loadCategories();
  }

  allCategories = () => this.categories();
  vocabularyCategories = () => this.categories().filter(c => c.type === 'vocabulary');
  grammarCategories = () => this.categories().filter(c => c.type === 'grammar');

  filteredCategories = () => {
    switch (this.selectedTab) {
      case 'vocabulary':
        return this.vocabularyCategories();
      case 'grammar':
        return this.grammarCategories();
      default:
        return this.allCategories();
    }
  };

  loadCategories() {
    this.adminService.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories);
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        alert('Failed to load categories. Please try again.');
      }
    });
  }

  openAddModal() {
    this.editingCategory = null;
    this.resetForm();
    this.showModal = true;
  }

  editCategory(category: Category) {
    this.editingCategory = category;
    this.populateForm(category);
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingCategory = null;
    this.resetForm();
  }

  resetForm() {
    this.categoryForm.reset({
      color: this.predefinedColors[0]
    });
  }

  populateForm(category: Category) {
    this.categoryForm.patchValue({
      name: category.name,
      description: category.description,
      type: category.type,
      color: category.color
    });
  }

  saveCategory() {
    if (this.categoryForm.valid) {
      const formValue = this.categoryForm.value;
      const categoryData = {
        name: formValue.name,
        description: formValue.description || '',
        type: formValue.type,
        color: formValue.color,
        order: this.editingCategory?.order || this.getNextOrder(formValue.type)
      };

      if (this.editingCategory) {
        // Update existing category
        this.adminService.updateCategory(this.editingCategory.id, categoryData).subscribe({
          next: (updated) => {
            const list = this.categories().map(c => 
              c.id === this.editingCategory!.id ? updated : c
            );
            this.categories.set(list);
            this.closeModal();
          },
          error: (error) => {
            console.error('Error updating category:', error);
            alert('Failed to update category. Please try again.');
          }
        });
      } else {
        // Add new category
        this.adminService.createCategory(categoryData).subscribe({
          next: (created) => {
            this.categories.set([...this.categories(), created]);
            this.closeModal();
          },
          error: (error) => {
            console.error('Error creating category:', error);
            alert('Failed to create category. Please try again.');
          }
        });
      }
    }
  }

  deleteCategory(id: number) {
    const category = this.categories().find(c => c.id === id);
    if (!category) return;

    // First check usage
    this.adminService.getCategoryUsage(id).subscribe({
      next: (usage) => {
        this.categoryUsage = usage;
        this.deletingCategory = category;
        
        if (usage.has_content) {
          // Show reassignment modal
          this.showReassignModal = true;
        } else {
          // Safe to delete directly
          this.confirmDirectDeletion(id, category.name);
        }
      },
      error: (error) => {
        console.error('Error checking category usage:', error);
        // Fallback to basic confirmation
        this.confirmDirectDeletion(id, category.name);
      }
    });
  }

  confirmDirectDeletion(id: number, categoryName: string) {
    if (confirm(`Are you sure you want to delete the category "${categoryName}"?`)) {
      this.adminService.deleteCategory(id).subscribe({
        next: () => {
          const updated = this.categories().filter(c => c.id !== id);
          this.categories.set(updated);
          alert('Category deleted successfully!');
        },
        error: (error) => {
          console.error('Error deleting category:', error);
          if (error.status === 400) {
            alert(error.message || 'Cannot delete category with associated content.');
          } else {
            alert('Failed to delete category. Please try again.');
          }
        }
      });
    }
  }

  reassignAndDelete(targetCategoryId: number) {
    if (!this.deletingCategory) return;

    this.adminService.reassignCategoryContent(this.deletingCategory.id, targetCategoryId).subscribe({
      next: (result) => {
        // Now delete the original category
        this.adminService.deleteCategory(this.deletingCategory!.id, true).subscribe({
          next: () => {
            const updated = this.categories().filter(c => c.id !== this.deletingCategory!.id);
            this.categories.set(updated);
            this.closeReassignModal();
            alert(`Category deleted successfully! ${result.total_updated} items were moved to the new category.`);
          },
          error: (error) => {
            console.error('Error deleting category after reassignment:', error);
            this.closeReassignModal();
            alert('Content was reassigned but failed to delete the category. Please try again.');
          }
        });
      },
      error: (error) => {
        console.error('Error reassigning category content:', error);
        alert('Failed to reassign content. Please try again.');
      }
    });
  }

  forceDelete() {
    if (!this.deletingCategory) return;

    if (confirm(`Are you sure you want to FORCE DELETE "${this.deletingCategory.name}"? This will leave ${this.categoryUsage.total_count} items without a proper category.`)) {
      this.adminService.deleteCategory(this.deletingCategory.id, true).subscribe({
        next: () => {
          const updated = this.categories().filter(c => c.id !== this.deletingCategory!.id);
          this.categories.set(updated);
          this.closeReassignModal();
          alert('Category force deleted. Associated content may need manual cleanup.');
        },
        error: (error) => {
          console.error('Error force deleting category:', error);
          alert('Failed to delete category. Please try again.');
        }
      });
    }
  }

  closeReassignModal() {
    this.showReassignModal = false;
    this.deletingCategory = null;
    this.categoryUsage = null;
  }

  getAvailableTargetCategories() {
    if (!this.deletingCategory) return [];
    
    return this.categories().filter(c => 
      c.id !== this.deletingCategory!.id && 
      c.type === this.deletingCategory!.type
    );
  }

  getUsageCount(categoryId: number): number {
    // Mock usage count - in real implementation, this would come from the API
    const mockUsage: { [key: number]: number } = {
      1: 25, // Greetings
      2: 42, // Food & Drink
      3: 15, // Particles
      4: 8   // Verb Conjugation
    };
    return mockUsage[categoryId] || 0;
  }

  getNextOrder(type: 'vocabulary' | 'grammar'): number {
    const typedCategories = this.categories().filter(c => c.type === type);
    return typedCategories.length > 0 ? Math.max(...typedCategories.map(c => c.order)) + 1 : 1;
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
      const items = [...this.filteredCategories()];
      const draggedItem = items[this.draggedIndex];
      
      items.splice(this.draggedIndex, 1);
      items.splice(dropIndex, 0, draggedItem);
      
      // Update order numbers
      items.forEach((item, index) => {
        item.order = index + 1;
      });

      // Update the main categories array
      const updatedCategories = this.categories().map(category => {
        const updatedItem = items.find(item => item.id === category.id);
        return updatedItem || category;
      });

      this.categories.set(updatedCategories);
      this.hasOrderChanged = true;
    }
    
    this.draggedIndex = null;
  }

  saveOrder() {
    // Save the new order to the backend
    console.log('Saving new order:', this.filteredCategories().map(c => ({ id: c.id, order: c.order })));
    this.hasOrderChanged = false;
  }

  trackByFn(index: number, item: Category) {
    return item.id;
  }

  goBack() {
    this.router.navigate(['/admin']);
  }
}