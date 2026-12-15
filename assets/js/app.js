const viewer = document.querySelector('dialog');
if (viewer) {
  const image = viewer.querySelector('img');
  document.querySelectorAll('[data-image]').forEach(button=>{
    button.addEventListener('click',()=>{
      image.src=button.dataset.image;
      image.alt=button.dataset.caption;
      viewer.querySelector('p').textContent=button.dataset.caption;
      viewer.showModal();
    });
  });
  viewer.querySelector('button').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
}
