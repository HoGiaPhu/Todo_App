import React from 'react';

const FilterBar = ({ search, onSearchChange, filter, onFilterChange }) => {
  return (
    <div className="filter-group">
      <input 
        type="text" 
        placeholder="Tìm kiếm công việc..." 
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <select value={filter} onChange={(e) => onFilterChange(e.target.value)}>
        <option value="">Tất cả trạng thái</option>
        <option value="false">Chưa hoàn thành</option>
        <option value="true">Đã hoàn thành</option>
      </select>
    </div>
  );
};

export default FilterBar;