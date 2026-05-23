const currentUser = localStorage.getItem("user");

if(!currentUser){

    window.location.href =
        "login.html";

}



/* =========================
   BUSCAR PELÍCULAS
========================= */

async function buscarPeliculas(){

    console.log(
        "[Movies Service] Searching movies..."
    );

    const query =
        document.getElementById(
            "searchInput"
        ).value;

    if(query.trim() === "") return;

    const response = await fetch(
        `http://localhost:3001/movies/search?q=${query}`
    );

    const data =
        await response.json();

    const moviesContainer =
        document.getElementById(
            "moviesContainer"
        );

    moviesContainer.innerHTML = "";



    data.forEach(movie => {

        moviesContainer.innerHTML += `
        
        <div class="movie-card">

            <img 
                src="https://image.tmdb.org/t/p/w500${movie.poster_path}"
            >

            <div class="movie-info">

                <h3>
                    ${movie.title}
                </h3>

                <p>
                    📅 ${
                        movie.release_date ||
                        "Sin fecha"
                    }
                </p>

                <div class="buttons">

                    <button 
                        class="icon-btn favorite"
                        onclick="toggleFavorite(
                            this,
                            '${movie.title}',
                            'https://image.tmdb.org/t/p/w500${movie.poster_path}'
                        )"
                    >
                        ♡
                    </button>


                    <button 
                        class="rate-btn"
                        onclick="mostrarRating(this)"
                    >
                        Calificar
                    </button>

                </div>


                <div class="rating-stars">

                </div>

            </div>

        </div>
        
        `;

    });

}



/* =========================
   FAVORITOS
========================= */

async function toggleFavorite(
    button,
    movieTitle,
    poster
){

    console.log(
        "[Favorites Service] Saving favorite..."
    );

    const username =
        localStorage.getItem("user");

    const response = await fetch(
        "http://localhost:3003/favorites",
        {
            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                username,
                movieTitle,
                poster
            })
        }
    );

    const data =
        await response.json();

    if(data.favorite){

        button.classList.add("active");

        button.innerHTML = "♥";

    }else{

        button.classList.remove("active");

        button.innerHTML = "♡";

    }

}



/* =========================
   MOSTRAR REVIEW BOX
========================= */

function mostrarRating(button){

    const container =
        button.parentElement
        .parentElement
        .querySelector(".rating-stars");



    if(container.innerHTML !== ""){

        container.innerHTML = "";

        return;

    }



    let starsHTML = "";

    for(let i = 1; i <= 5; i++){

        starsHTML += `
        
        <span 
            class="star"
            onclick="selectStars(this, ${i})"
        >
            ★
        </span>
        
        `;

    }



    container.innerHTML = `
    
    <div class="review-box">

        <div 
            class="stars-container"
        >
            ${starsHTML}
        </div>

        <textarea
            class="review-input"
            placeholder="Escribe una reseña (opcional)"
        ></textarea>

        <button
            class="save-review-btn"
            onclick="guardarReview(this)"
        >
            Guardar reseña
        </button>

    </div>
    
    `;

}



/* =========================
   SELECCIONAR ESTRELLAS
========================= */

function selectStars(
    starElement,
    rating
){

    const stars =
        starElement.parentElement
        .querySelectorAll(".star");



    stars.forEach((star, index) => {

        if(index < rating){

            star.classList.add("active");

        }else{

            star.classList.remove("active");

        }

    });



    starElement.parentElement.dataset.rating =
        rating;

}



/* =========================
   GUARDAR REVIEW
========================= */

async function guardarReview(button){

    console.log(
        "[Ratings Service] Saving review..."
    );

    const reviewBox =
        button.closest(".review-box");



    const rating =
        reviewBox.querySelector(
            ".stars-container"
        ).dataset.rating;



    if(!rating){

        alert(
            "Selecciona una calificación"
        );

        return;

    }



    const review =
        reviewBox.querySelector(
            ".review-input"
        ).value;



    const card =
        button.closest(".movie-card");



    const movieTitle =
        card.querySelector("h3").innerText;



    const poster =
        card.querySelector("img").src;



    const username =
        localStorage.getItem("user");



    await fetch(
        "http://localhost:3004/ratings",
        {
            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                username,
                movieTitle,
                poster,
                rating,
                review
            })
        }
    );



    alert(
        "Reseña guardada ⭐"
    );



    reviewBox.innerHTML = "";

}



/* =========================
   LOGOUT
========================= */

function logout(){

    console.log(
        "[Users Service] Closing session..."
    );

    localStorage.removeItem("user");

    window.location.href =
        "login.html";

}