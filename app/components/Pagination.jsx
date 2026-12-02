import { useEffect } from 'react';


/**
 * One pagination control. With `href` it is a real link (crawlable without
 * JavaScript, JS Rendering Audit); a normal click still pages in place.
 */
const PageControl = ({ href, onClick, className = '', disabled, children }) => {
    if (href) {
        return (
            <a
                href={href}
                className={`page-link ${className}`.trim()}
                onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
                    event.preventDefault();
                    onClick();
                }}
            >
                {children}
            </a>
        );
    }
    return (
        <button onClick={onClick} className={className} disabled={disabled}>
            {children}
        </button>
    );
};

export const CustomPagination = ({ totalPages, onPageChange, currentPage = 0, getPageHref }) => {
    const hrefFor = (page) => (getPageHref ? getPageHref(page) : undefined);
    const safeCurrentPage = Math.min(Math.max(currentPage, 0), Math.max(totalPages - 1, 0));
  
    const handleFirst = () => onPageChange(0);
    const handlePrevious = () => onPageChange(Math.max(safeCurrentPage - 1, 0));
    const handleNext = () => onPageChange(Math.min(safeCurrentPage + 1, totalPages - 1));
    const handleLast = () => onPageChange(totalPages - 1);
    const handlePageClick = (page) => onPageChange(page);
  
    useEffect(()=>{
        if(document.querySelector(".filter-box")){
            let target = document.querySelector(".filter-box");
            if (safeCurrentPage !== 0) {
              window.scrollTo({ top: target.offsetTop, behavior: 'smooth' })
            }
        }
    },[safeCurrentPage])
    const renderPageNumbers = () => {
      const pages = [];
      let startPage, endPage;
  
      if (totalPages <= 7) {
        // Less than or equal to 7 pages, show all
        startPage = 0;
        endPage = totalPages - 1;
      } else {
        // More than 7 pages, calculate range
        if (safeCurrentPage <= 3) {
          startPage = 0;
          endPage = 5;
        } else if (safeCurrentPage >= totalPages - 4) {
          startPage = totalPages - 6;
          endPage = totalPages - 1;
        } else {
          startPage = safeCurrentPage - 2;
          endPage = safeCurrentPage + 3;
        }
      }
  
      for (let i = startPage; i <= endPage -1; i++) {
        if (i >= 0 && i < totalPages) {
          pages.push(
            <PageControl
              key={i}
              href={hrefFor(i)}
              onClick={() => handlePageClick(i)}
              className={i === safeCurrentPage ? 'active' : ''}
            >
              {i + 1}
            </PageControl>
          );
        }
      }
  
      return pages;
    };
    return (
        <div className='flex justify-center'>
        <div className="pagination">
            {safeCurrentPage > 2 && <PageControl href={hrefFor(0)} onClick={handleFirst}>First</PageControl>}
            {safeCurrentPage != 0 && <PageControl href={hrefFor(Math.max(safeCurrentPage - 1, 0))} onClick={handlePrevious} disabled={safeCurrentPage === 0}>Previous</PageControl>}
            {renderPageNumbers()}
            {totalPages <= 5 && safeCurrentPage != totalPages && <PageControl href={hrefFor(totalPages - 1)} className={`${safeCurrentPage == (totalPages-1) ? "active" : ""}`} onClick={handleLast} >{totalPages}</PageControl>}
            {safeCurrentPage != (totalPages-1) && <PageControl href={hrefFor(Math.min(safeCurrentPage + 1, totalPages - 1))} onClick={handleNext} disabled={safeCurrentPage === totalPages - 1}>Next</PageControl>}
            {totalPages > 5 && safeCurrentPage != totalPages && <PageControl href={hrefFor(totalPages - 1)} className={`${safeCurrentPage == (totalPages-1) ? "active" : ""}`} onClick={handleLast} >{totalPages}</PageControl>}
        </div>
    </div>
    );
  };
  
